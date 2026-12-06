import express from 'express';
import {
  adminGetReviews,
  adminGetReviewById,
  adminModerateReview,
  adminDeleteReview
} from './review.controller.js';
import { authenticate, authorize } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { validateAdminModerateReview } from './review.validation.js';

const router = express.Router();

// All Admin Review Moderation routes require admin or super_admin role
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * tags:
 *   name: Reviews Moderation (Admin)
 *   description: Administrative review listing, search, moderation (approved/pending/hidden/rejected), and deletion
 */

/**
 * @swagger
 * /admin/reviews:
 *   get:
 *     summary: List all reviews with status filter, productId filter, search, and pagination
 *     tags: [Reviews Moderation (Admin)]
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
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, approved, pending, hidden, rejected]
 *       - in: query
 *         name: productId
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by review comment, product name/SKU, or customer name/email
 *     responses:
 *       200:
 *         description: Paginated list of reviews
 *       403:
 *         description: Admin role required
 */
router.get('/', adminGetReviews);

/**
 * @swagger
 * /admin/reviews/{id}:
 *   get:
 *     summary: Get full details of a single review
 *     tags: [Reviews Moderation (Admin)]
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
 *         description: Review details
 *       404:
 *         description: Review not found
 */
router.get('/:id', adminGetReviewById);

/**
 * @swagger
 * /admin/reviews/{id}/status:
 *   patch:
 *     summary: Moderate review status (approved, pending, hidden, rejected) and recalculate product rating
 *     tags: [Reviews Moderation (Admin)]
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
 *                 enum: [approved, pending, hidden, rejected]
 *     responses:
 *       200:
 *         description: Moderation status updated with moderatedBy & moderatedAt
 *       400:
 *         description: Invalid moderation status
 *       404:
 *         description: Review not found
 */
router.patch('/:id/status', validate(validateAdminModerateReview), adminModerateReview);

/**
 * @swagger
 * /admin/reviews/{id}:
 *   delete:
 *     summary: Permanently delete a review and recalculate product rating
 *     tags: [Reviews Moderation (Admin)]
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
 *         description: Review deleted
 *       404:
 *         description: Review not found
 */
router.delete('/:id', adminDeleteReview);

export default router;
