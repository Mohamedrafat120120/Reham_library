import express from 'express';
import {
  getMyReviews,
  updateMyReview,
  deleteMyReview
} from './review.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateUpdateReview } from './review.validation.js';

const router = express.Router();

// Customer self-service review routes require authenticated Customer
router.use(authenticate, authorize('customer'));

/**
 * @swagger
 * tags:
 *   name: Reviews & Ratings (Customer)
 *   description: Product reviews, ratings, verified purchase indicators, and customer review management
 */

/**
 * @swagger
 * /reviews/my-reviews:
 *   get:
 *     summary: List all reviews written by the authenticated customer
 *     tags: [Reviews & Ratings (Customer)]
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
 *     responses:
 *       200:
 *         description: Paginated list of customer's reviews
 *       401:
 *         description: Authentication required
 */
router.get('/my-reviews', getMyReviews);

/**
 * @swagger
 * /reviews/{reviewId}:
 *   patch:
 *     summary: Update an existing review owned by the customer (rating and/or comment)
 *     tags: [Reviews & Ratings (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 1000
 *     responses:
 *       200:
 *         description: Review updated and product rating recalculated
 *       400:
 *         description: Validation error
 *       403:
 *         description: Review belongs to another customer
 *       404:
 *         description: Review not found
 */
router.patch('/:reviewId', validate(validateUpdateReview), updateMyReview);

/**
 * @swagger
 * /reviews/{reviewId}:
 *   delete:
 *     summary: Delete an existing review owned by the customer
 *     tags: [Reviews & Ratings (Customer)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Review deleted and product rating recalculated
 *       403:
 *         description: Review belongs to another customer
 *       404:
 *         description: Review not found
 */
router.delete('/:reviewId', deleteMyReview);

export default router;
