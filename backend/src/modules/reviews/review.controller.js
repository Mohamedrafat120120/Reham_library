import { reviewService } from './review.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Public: Get approved reviews for a product
 * GET /api/v1/products/:productId/reviews
 */
export const getProductReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.getProductReviews(req.params.productId, req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Customer: Create a review for a product
 * POST /api/v1/products/:productId/reviews
 */
export const createProductReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(
    req.user._id,
    req.params.productId,
    req.body
  );

  res.status(201).json({
    status: 'success',
    message: 'تم إضافة تقييمك بنجاح / Review submitted successfully',
    data: {
      review
    }
  });
});

/**
 * Customer: Get authenticated customer's own reviews
 * GET /api/v1/reviews/my-reviews
 */
export const getMyReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.getCustomerReviews(req.user._id, req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Customer: Update own review
 * PATCH /api/v1/reviews/:reviewId
 */
export const updateMyReview = asyncHandler(async (req, res) => {
  const review = await reviewService.updateCustomerReview(
    req.user._id,
    req.params.reviewId,
    req.body
  );

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث التقييم بنجاح / Review updated successfully',
    data: {
      review
    }
  });
});

/**
 * Customer: Delete own review
 * DELETE /api/v1/reviews/:reviewId
 */
export const deleteMyReview = asyncHandler(async (req, res) => {
  await reviewService.deleteCustomerReview(req.user._id, req.params.reviewId);

  res.status(200).json({
    status: 'success',
    message: 'تم حذف التقييم بنجاح / Review deleted successfully'
  });
});

/**
 * Admin: List all reviews with search & moderation filters
 * GET /api/v1/admin/reviews
 */
export const adminGetReviews = asyncHandler(async (req, res) => {
  const result = await reviewService.adminGetReviews(req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Admin: Get single review details
 * GET /api/v1/admin/reviews/:id
 */
export const adminGetReviewById = asyncHandler(async (req, res) => {
  const review = await reviewService.adminGetReviewById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      review
    }
  });
});

/**
 * Admin: Moderate review status
 * PATCH /api/v1/admin/reviews/:id/status
 */
export const adminModerateReview = asyncHandler(async (req, res) => {
  const review = await reviewService.adminModerateReview(
    req.user._id,
    req.params.id,
    req.body.status
  );

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث حالة التقييم بنجاح / Review status updated successfully',
    data: {
      review
    }
  });
});

/**
 * Admin: Delete any review
 * DELETE /api/v1/admin/reviews/:id
 */
export const adminDeleteReview = asyncHandler(async (req, res) => {
  await reviewService.adminDeleteReview(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'تم حذف التقييم بنجاح / Review deleted successfully'
  });
});
