import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} from './cart.controller.js';
import { applyCouponToCart, removeCouponFromCart } from '../coupons/coupon.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateAddToCart, validateUpdateCartItem } from './cart.validation.js';
import { validateApplyCoupon } from '../coupons/coupon.validation.js';

const router = express.Router();

// All Cart endpoints require an authenticated Customer
router.use(authenticate, authorize('customer'));

/**
 * @swagger
 * tags:
 *   name: Shopping Cart (Customer)
 *   description: Authenticated customer shopping cart management with server-side EGP pricing & stock validation
 */

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Retrieve the authenticated customer's shopping cart
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Populated cart with server-calculated EGP totals and availability flags
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Customer role required
 */
router.get('/', getCart);

/**
 * @swagger
 * /cart/items:
 *   post:
 *     summary: Add a product to the cart or increment its quantity if already present
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId]
 *             properties:
 *               productId:
 *                 type: string
 *                 description: MongoDB ObjectId of the product
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *                 default: 1
 *     responses:
 *       200:
 *         description: Updated cart with populated items and totals
 *       400:
 *         description: Invalid productId, inactive product, invalid quantity, or insufficient stock
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Product not found
 */
router.post('/items', validate(validateAddToCart), addToCart);

/**
 * @swagger
 * /cart/items/{productId}:
 *   patch:
 *     summary: Update the exact quantity of a product in the cart
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *     responses:
 *       200:
 *         description: Updated cart
 *       400:
 *         description: Invalid quantity, inactive product, or quantity exceeds stock
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Cart or cart item not found
 */
router.patch('/items/:productId', validate(validateUpdateCartItem), updateCartItem);

/**
 * @swagger
 * /cart/items/{productId}:
 *   delete:
 *     summary: Remove a product from the cart
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Updated cart after item removal
 *       400:
 *         description: Invalid productId
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Cart or item not found
 */
router.delete('/items/:productId', removeCartItem);

/**
 * @swagger
 * /cart:
 *   delete:
 *     summary: Clear all items from the customer's cart
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Empty cart returned
 *       401:
 *         description: Authentication required
 */
router.delete('/', clearCart);

/**
 * @swagger
 * /cart/coupon:
 *   post:
 *     summary: Apply a promotional coupon code to the authenticated customer's cart
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code:
 *                 type: string
 *                 example: REHAM20
 *     responses:
 *       200:
 *         description: Coupon applied and cart totals recalculated
 *       400:
 *         description: Invalid, expired, inactive, exhausted, or ineligible coupon
 *       404:
 *         description: Coupon not found
 */
router.post('/coupon', validate(validateApplyCoupon), applyCouponToCart);

/**
 * @swagger
 * /cart/coupon:
 *   delete:
 *     summary: Remove the applied coupon from the customer's cart
 *     tags: [Shopping Cart (Customer)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupon removed and cart totals recalculated
 */
router.delete('/coupon', removeCouponFromCart);

export default router;
