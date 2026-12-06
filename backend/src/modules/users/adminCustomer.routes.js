import express from 'express';
import { User } from './user.model.js';
import { Order } from '../orders/order.model.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { roundCurrency } from '../../utils/validators.js';

const router = express.Router();

router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Customers Management (Admin)
 *   description: Read-only administrative customer directory with order counts and total spending
 */

/**
 * @swagger
 * /admin/customers:
 *   get:
 *     summary: List registered customers with search, pagination, order count, and total spending
 *     tags: [Customers Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by fullName, email, or phone
 *     responses:
 *       200:
 *         description: Paginated list of customers (excluding password hashes and secrets)
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin role required
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = { role: 'customer' };

    if (req.query.search && typeof req.query.search === 'string' && req.query.search.trim()) {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ fullName: regex }, { email: regex }, { phone: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('fullName email phone isActive createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter)
    ]);

    const userIds = users.map((u) => u._id);

    const orderStats = userIds.length
      ? await Order.aggregate([
          {
            $match: {
              user: { $in: userIds },
              status: { $ne: 'cancelled' }
            }
          },
          {
            $group: {
              _id: '$user',
              ordersCount: { $sum: 1 },
              totalSpent: { $sum: '$pricing.total' }
            }
          }
        ])
      : [];

    const statsMap = new Map(
      orderStats.map((s) => [
        String(s._id),
        {
          ordersCount: s.ordersCount || 0,
          totalSpent: roundCurrency(s.totalSpent || 0)
        }
      ])
    );

    const customers = users.map((u) => {
      const st = statsMap.get(String(u._id)) || { ordersCount: 0, totalSpent: 0 };
      return {
        id: u._id.toString(),
        fullName: u.fullName,
        email: u.email,
        phone: u.phone || '',
        isActive: Boolean(u.isActive),
        createdAt: u.createdAt,
        ordersCount: st.ordersCount,
        totalSpent: st.totalSpent
      };
    });

    res.status(200).json({
      status: 'success',
      customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page * limit < total
      }
    });
  })
);

export default router;
