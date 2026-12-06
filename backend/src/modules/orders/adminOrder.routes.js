import express from 'express';
import {
  adminGetOrders,
  adminGetOrderById,
  adminUpdateOrderStatus,
  adminUpdatePaymentStatus
} from './order.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import {
  validateAdminUpdateOrderStatus,
  validateAdminUpdatePaymentStatus
} from './order.validation.js';

const router = express.Router();

// All Admin Order endpoints require admin or super_admin role
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Orders Management (Admin)
 *   description: Administrative order listing, search, status lifecycle transitions, and InstaPay payment verification
 */

/**
 * @swagger
 * /admin/orders:
 *   get:
 *     summary: List all customer orders with pagination, search, and filters
 *     tags: [Orders Management (Admin)]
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
 *         description: Search by orderNumber, customer fullName, phone, or email
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, pending, confirmed, processing, shipped, delivered, cancelled]
 *       - in: query
 *         name: paymentStatus
 *         schema:
 *           type: string
 *           enum: [all, pending, pending_verification, paid, failed, refunded]
 *       - in: query
 *         name: paymentMethod
 *         schema:
 *           type: string
 *           enum: [all, instapay, cash_on_delivery]
 *     responses:
 *       200:
 *         description: Paginated list of all orders
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin or Super Admin role required
 */
router.get('/', adminGetOrders);

/**
 * @swagger
 * /admin/orders/{id}:
 *   get:
 *     summary: Get full details of any order (including user, statusHistory, and payment audit trail)
 *     tags: [Orders Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID or orderNumber
 *     responses:
 *       200:
 *         description: Complete order details
 *       403:
 *         description: Admin role required
 *       404:
 *         description: Order not found
 */
router.get('/:id', adminGetOrderById);

/**
 * @swagger
 * /admin/orders/{id}/status:
 *   patch:
 *     summary: Transition an order's fulfillment status (enforces valid lifecycle transitions & restores stock on cancel)
 *     description: "Allowed transitions: pending -> [confirmed, processing, cancelled]; confirmed -> [processing, shipped, cancelled]; processing -> [shipped, cancelled]; shipped -> [delivered]; delivered/cancelled -> terminal."
 *     tags: [Orders Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, processing, shipped, delivered, cancelled]
 *               note:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order status updated and recorded in statusHistory
 *       400:
 *         description: Invalid status or disallowed lifecycle transition
 *       403:
 *         description: Admin role required
 *       404:
 *         description: Order not found
 */
router.patch('/:id/status', validate(validateAdminUpdateOrderStatus), adminUpdateOrderStatus);

/**
 * @swagger
 * /admin/orders/{id}/payment-status:
 *   patch:
 *     summary: Verify or update payment status (e.g., mark InstaPay transfer as paid)
 *     tags: [Orders Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, pending_verification, paid, failed, refunded]
 *               referenceNumber:
 *                 type: string
 *               note:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment status updated with verifiedBy and verifiedAt audit fields
 *       400:
 *         description: Invalid payment status
 *       403:
 *         description: Admin role required
 *       404:
 *         description: Order not found
 */
router.patch('/:id/payment-status', validate(validateAdminUpdatePaymentStatus), adminUpdatePaymentStatus);

export default router;
