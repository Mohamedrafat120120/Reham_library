import express from 'express';
import {
  adminGetCoupons,
  adminGetCouponById,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon
} from './coupon.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateCreateCoupon, validateUpdateCoupon } from './coupon.validation.js';

const router = express.Router();

// All Admin Coupon routes require admin or super_admin role
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Coupons Management (Admin)
 *   description: Administrative management of promotional percentage & fixed EGP discount coupons
 */

/**
 * @swagger
 * /admin/coupons:
 *   get:
 *     summary: List coupons with search, type/status filtering, and pagination
 *     tags: [Coupons Management (Admin)]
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
 *         description: Search by coupon code or description
 *       - in: query
 *         name: discountType
 *         schema:
 *           type: string
 *           enum: [all, percentage, fixed]
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, active, inactive, expired, upcoming]
 *     responses:
 *       200:
 *         description: Paginated list of coupons
 *       403:
 *         description: Admin role required
 */
router.get('/', adminGetCoupons);

/**
 * @swagger
 * /admin/coupons/{id}:
 *   get:
 *     summary: Get full coupon details by ID
 *     tags: [Coupons Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Coupon document
 *       404:
 *         description: Coupon not found
 */
router.get('/:id', adminGetCouponById);

/**
 * @swagger
 * /admin/coupons:
 *   post:
 *     summary: Create a new promotional coupon
 *     tags: [Coupons Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, discountType, discountValue, expiresAt]
 *             properties:
 *               code:
 *                 type: string
 *                 example: REHAM20
 *               description:
 *                 type: string
 *               discountType:
 *                 type: string
 *                 enum: [percentage, fixed]
 *               discountValue:
 *                 type: number
 *                 example: 20
 *               maxDiscountAmount:
 *                 type: number
 *                 nullable: true
 *               minOrderAmount:
 *                 type: number
 *                 default: 0
 *               applicableCategories:
 *                 type: array
 *                 items:
 *                   type: string
 *               applicableProducts:
 *                 type: array
 *                 items:
 *                   type: string
 *               usageLimit:
 *                 type: integer
 *                 nullable: true
 *               perUserLimit:
 *                 type: integer
 *                 default: 1
 *               startsAt:
 *                 type: string
 *                 format: date-time
 *               expiresAt:
 *                 type: string
 *                 format: date-time
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Coupon created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Duplicate coupon code
 */
router.post('/', validate(validateCreateCoupon), adminCreateCoupon);

/**
 * @swagger
 * /admin/coupons/{id}:
 *   patch:
 *     summary: Update an existing coupon (e.g., activate/deactivate, adjust dates or limits)
 *     tags: [Coupons Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated coupon
 *       400:
 *         description: Validation error
 *       404:
 *         description: Coupon not found
 *       409:
 *         description: Duplicate coupon code
 */
router.patch('/:id', validate(validateUpdateCoupon), adminUpdateCoupon);

/**
 * @swagger
 * /admin/coupons/{id}:
 *   delete:
 *     summary: Delete an unused coupon, or safely deactivate it if already used in orders
 *     tags: [Coupons Management (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Coupon deleted or safely deactivated
 *       404:
 *         description: Coupon not found
 */
router.delete('/:id', adminDeleteCoupon);

export default router;
