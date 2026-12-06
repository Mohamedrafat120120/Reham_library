import mongoose from 'mongoose';
import { REVIEW_STATUSES } from './review.model.js';

export const isValidObjectId = (id) => {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
};

/**
 * Validate POST /api/v1/products/:productId/reviews payload
 */
export const validateCreateReview = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }

  const { rating, comment } = body;

  if (rating === undefined || rating === null || typeof rating !== 'number' || !Number.isInteger(rating)) {
    return 'التقييم يجب أن يكون رقماً صحيحاً من 1 إلى 5 / Rating must be an integer between 1 and 5';
  }

  if (rating < 1 || rating > 5) {
    return 'التقييم يجب أن يكون بين 1 و 5 نجوم / Rating must be between 1 and 5';
  }

  if (!comment || typeof comment !== 'string' || comment.trim().length < 3) {
    return 'التعليق مطلوب (3 أحرف على الأقل) / Review comment must be at least 3 characters long';
  }

  if (comment.trim().length > 1000) {
    return 'التعليق لا يمكن أن يتجاوز 1000 حرف / Review comment cannot exceed 1000 characters';
  }

  return null;
};

/**
 * Validate PATCH /api/v1/reviews/:reviewId payload
 */
export const validateUpdateReview = (body) => {
  if (!body || typeof body !== 'object' || (body.rating === undefined && body.comment === undefined)) {
    return 'يجب إرسال التقييم أو التعليق للتحديث / Provide rating or comment to update';
  }

  const { rating, comment } = body;

  if (rating !== undefined) {
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return 'التقييم يجب أن يكون رقماً صحيحاً من 1 إلى 5 / Rating must be an integer between 1 and 5';
    }
  }

  if (comment !== undefined) {
    if (typeof comment !== 'string' || comment.trim().length < 3) {
      return 'التعليق يجب أن يكون 3 أحرف على الأقل / Review comment must be at least 3 characters long';
    }
    if (comment.trim().length > 1000) {
      return 'التعليق لا يمكن أن يتجاوز 1000 حرف / Review comment cannot exceed 1000 characters';
    }
  }

  return null;
};

/**
 * Validate PATCH /api/v1/admin/reviews/:id/status payload
 */
export const validateAdminModerateReview = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }

  const { status } = body;
  if (!status || typeof status !== 'string' || !REVIEW_STATUSES.includes(status.trim().toLowerCase())) {
    return `حالة المراجعة غير صالحة، القيم المسموحة: ${REVIEW_STATUSES.join(', ')}`;
  }

  return null;
};
