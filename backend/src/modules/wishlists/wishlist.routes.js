import express from 'express';
import {
  getWishlist,
  addToWishlist,
  removeWishlistItem,
  clearWishlist,
  moveWishlistItemToCart
} from './wishlist.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateAddToWishlist, validateMoveToCart } from './wishlist.validation.js';

const router = express.Router();

// All Wishlist endpoints require an authenticated Customer
router.use(authenticate, authorize('customer'));

/**
 * @swagger
 * tags:
 *   name: Wishlist (Customer)
 *   description: Authenticated customer wishlist management and move-to-cart operations
 */

/**
 * @swagger
 * /wishlist:
 *   get:
 *     summary: Retrieve the authenticated customer's wishlist
 *     tags: [Wishlist (Customer)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Populated wishlist with Store-compatible product objects
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Customer role required
 */
router.get('/', getWishlist);

/**
 * @swagger
 * /wishlist/items:
 *   post:
 *     summary: Add a product to the wishlist (prevents duplicates)
 *     tags: [Wishlist (Customer)]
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
 *     responses:
 *       200:
 *         description: Updated wishlist (idempotent if already present)
 *       400:
 *         description: Invalid productId or inactive product
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Product not found
 */
router.post('/items', validate(validateAddToWishlist), addToWishlist);

/**
 * @swagger
 * /wishlist/items/{productId}/move-to-cart:
 *   post:
 *     summary: Move a wishlist item to the shopping cart (removes from wishlist only after cart addition succeeds)
 *     tags: [Wishlist (Customer)]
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
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *                 default: 1
 *     responses:
 *       200:
 *         description: Product moved to cart; returns updated cart and wishlist
 *       400:
 *         description: Product inactive, out of stock, or invalid quantity (wishlist item preserved)
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Wishlist or item not found
 */
router.post('/items/:productId/move-to-cart', validate(validateMoveToCart), moveWishlistItemToCart);

/**
 * @swagger
 * /wishlist/items/{productId}:
 *   delete:
 *     summary: Remove a product from the wishlist
 *     tags: [Wishlist (Customer)]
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
 *         description: Updated wishlist
 *       400:
 *         description: Invalid productId
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Wishlist or item not found
 */
router.delete('/items/:productId', removeWishlistItem);

/**
 * @swagger
 * /wishlist:
 *   delete:
 *     summary: Clear all items from the customer's wishlist
 *     tags: [Wishlist (Customer)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Empty wishlist returned
 *       401:
 *         description: Authentication required
 */
router.delete('/', clearWishlist);

export default router;
