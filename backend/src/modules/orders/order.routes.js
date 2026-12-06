import express from 'express';
import {
  checkout,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder
} from './order.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateCheckout, validateCancelOrder } from './order.validation.js';

const router = express.Router();

// All Customer Order endpoints require an authenticated Customer
router.use(authenticate, authorize('customer'));

/**
 * @swagger
 * tags:
 *   name: Orders & Checkout (Customer)
 *   description: Customer checkout from cart, order history, order details, and eligible cancellation
 */

/**
 * @swagger
 * /orders/checkout:
 *   post:
 *     summary: Place a new order from the customer's shopping cart
 *     description: Validates cart, products, stock, Egyptian governorate, and payment policy; computes prices & shipping server-side from StoreSetting; deducts tracked inventory atomically and clears cart.
 *     tags: [Orders & Checkout (Customer)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [paymentMethod]
 *             properties:
 *               shippingAddress:
 *                 type: object
 *                 required: [fullName, phone, governorateId, city, address]
 *                 properties:
 *                   fullName:
 *                     type: string
 *                     example: أحمد محمد علي
 *                   phone:
 *                     type: string
 *                     example: "01012345678"
 *                   whatsapp:
 *                     type: string
 *                     example: "01012345678"
 *                   email:
 *                     type: string
 *                     example: ahmed@example.com
 *                   governorateId:
 *                     type: string
 *                     example: cairo
 *                   city:
 *                     type: string
 *                     example: مدينة نصر
 *                   address:
 *                     type: string
 *                     example: شارع عباس العقاد، عمارة 12، الدور الثالث
 *                   notes:
 *                     type: string
 *               paymentMethod:
 *                 type: string
 *                 enum: [instapay, cash_on_delivery]
 *                 example: instapay
 *               referenceNumber:
 *                 type: string
 *                 description: Optional InstaPay transaction reference number
 *               proofImageUrl:
 *                 type: string
 *                 description: Optional URL or path to InstaPay transfer screenshot
 *     responses:
 *       201:
 *         description: Order created with immutable snapshots, server-calculated EGP totals, and cleared cart
 *       400:
 *         description: Empty cart, invalid shipping/governorate, COD disabled, inactive product, or insufficient stock
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Customer role required
 */
router.post('/checkout', validate(validateCheckout), checkout);

/**
 * @swagger
 * /orders/my-orders:
 *   get:
 *     summary: Retrieve the authenticated customer's order history
 *     tags: [Orders & Checkout (Customer)]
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
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, pending, confirmed, processing, shipped, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Paginated list of customer's own orders
 *       401:
 *         description: Authentication required
 */
router.get('/my-orders', getMyOrders);

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Get full details of a single order owned by the customer
 *     tags: [Orders & Checkout (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order MongoDB ObjectId or orderNumber (e.g. RHM-20261128-XXXXX)
 *     responses:
 *       200:
 *         description: Order details with items, snapshots, pricing, and payment status
 *       403:
 *         description: Order belongs to another customer
 *       404:
 *         description: Order not found
 */
router.get('/:id', getMyOrderById);

/**
 * @swagger
 * /orders/{id}/cancel:
 *   patch:
 *     summary: Cancel an eligible owned order (pending or confirmed) and restore inventory once
 *     tags: [Orders & Checkout (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Order ID or orderNumber
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *     responses:
 *       200:
 *         description: Order cancelled and tracked inventory restored atomically
 *       400:
 *         description: Order already cancelled or past eligible cancellation stage (processing/shipped/delivered)
 *       403:
 *         description: Order belongs to another customer
 *       404:
 *         description: Order not found
 */
router.patch('/:id/cancel', validate(validateCancelOrder), cancelMyOrder);

export default router;
