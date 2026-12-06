import { Review } from './review.model.js';
import { Product } from '../products/product.model.js';
import { Order } from '../orders/order.model.js';
import { User } from '../users/user.model.js';
import { recalculateProductRating } from './ratingAggregation.service.js';
import { isValidObjectId } from './review.validation.js';
import { AppError } from '../../utils/AppError.js';

const serializeReview = (reviewDoc) => {
  if (!reviewDoc) return null;
  const r = typeof reviewDoc.toObject === 'function' ? reviewDoc.toObject() : reviewDoc;

  const userObj = r.user && typeof r.user === 'object' ? r.user : null;
  const productObj = r.product && typeof r.product === 'object' ? r.product : null;

  return {
    id: r._id.toString(),
    _id: r._id.toString(),
    product: productObj
      ? {
          id: productObj._id?.toString(),
          name: productObj.name,
          slug: productObj.slug,
          sku: productObj.sku || ''
        }
      : r.product?.toString(),
    user: userObj
      ? {
          id: userObj._id?.toString(),
          fullName: userObj.fullName
        }
      : r.user?.toString(),
    userName: userObj?.fullName || 'عميل المتجر',
    rating: r.rating,
    comment: r.comment,
    isVerifiedPurchase: Boolean(r.isVerifiedPurchase),
    status: r.status,
    moderatedBy: r.moderatedBy || null,
    moderatedAt: r.moderatedAt || null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt
  };
};

class ReviewService {
  /**
   * Determine server-side whether customer has a qualifying completed (delivered) order
   * containing the specified product.
   */
  async checkVerifiedPurchase(userId, productId) {
    const qualifyingOrder = await Order.exists({
      user: userId,
      'items.product': productId,
      status: 'delivered'
    });
    return Boolean(qualifyingOrder);
  }

  /**
   * Public: Get approved reviews for a product with pagination and rating summary
   */
  async getProductReviews(productId, query = {}) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    const product = await Product.findById(productId).select('ratingAverage reviewsCount status');
    if (!product) {
      throw new AppError('المنتج غير موجود / Product not found', 404);
    }

    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { product: product._id, status: 'approved' };

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('user', 'fullName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter)
    ]);

    return {
      reviews: reviews.map(serializeReview),
      summary: {
        ratingAverage: product.ratingAverage || 0,
        reviewsCount: product.reviewsCount || 0
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page * limit < total
      }
    };
  }

  /**
   * Customer: Create a review for an active product (one per customer per product)
   */
  async createReview(userId, productId, payload) {
    if (!isValidObjectId(String(productId))) {
      throw new AppError('معرف المنتج غير صالح / Invalid product ID', 400);
    }

    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError('المنتج غير موجود / Product not found', 404);
    }

    if (product.status !== 'active') {
      throw new AppError('لا يمكن تقييم منتج غير متاح حالياً / Cannot review an inactive product', 400);
    }

    const existing = await Review.findOne({ product: product._id, user: userId });
    if (existing) {
      throw new AppError(
        'لقد قمت بتقييم هذا المنتج مسبقاً، يمكنك تعديل تقييمك الحالي / You have already reviewed this product',
        409
      );
    }

    // Server-side verified purchase detection (never trust client input)
    const isVerifiedPurchase = await this.checkVerifiedPurchase(userId, product._id);

    let review;
    try {
      review = await Review.create({
        product: product._id,
        user: userId,
        rating: payload.rating,
        comment: payload.comment.trim(),
        isVerifiedPurchase,
        status: 'approved'
      });
    } catch (err) {
      if (err.code === 11000) {
        throw new AppError(
          'لقد قمت بتقييم هذا المنتج مسبقاً / You have already reviewed this product',
          409
        );
      }
      throw err;
    }

    await recalculateProductRating(product._id);
    await review.populate('user', 'fullName');

    return serializeReview(review);
  }

  /**
   * Customer: List authenticated customer's own reviews
   */
  async getCustomerReviews(userId, query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: userId };

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('product', 'name slug sku')
        .populate('user', 'fullName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter)
    ]);

    return {
      reviews: reviews.map(serializeReview),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page * limit < total
      }
    };
  }

  /**
   * Customer: Update own review (rating/comment only)
   */
  async updateCustomerReview(userId, reviewId, payload) {
    if (!isValidObjectId(String(reviewId))) {
      throw new AppError('معرف التقييم غير صالح / Invalid review ID', 400);
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError('التقييم غير موجود / Review not found', 404);
    }

    if (String(review.user) !== String(userId)) {
      throw new AppError('غير مصرح لك بتعديل هذا التقييم / You can only edit your own reviews', 403);
    }

    if (payload.rating !== undefined) review.rating = payload.rating;
    if (payload.comment !== undefined) review.comment = payload.comment.trim();

    await review.save();
    await recalculateProductRating(review.product);
    await review.populate('user', 'fullName');

    return serializeReview(review);
  }

  /**
   * Customer: Delete own review
   */
  async deleteCustomerReview(userId, reviewId) {
    if (!isValidObjectId(String(reviewId))) {
      throw new AppError('معرف التقييم غير صالح / Invalid review ID', 400);
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError('التقييم غير موجود / Review not found', 404);
    }

    if (String(review.user) !== String(userId)) {
      throw new AppError('غير مصرح لك بحذف هذا التقييم / You can only delete your own reviews', 403);
    }

    const productId = review.product;
    await Review.deleteOne({ _id: review._id });
    await recalculateProductRating(productId);
  }

  /**
   * Admin: List all reviews with status filter, product filter, search, and pagination
   */
  async adminGetReviews(query = {}) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};

    if (query.status && query.status !== 'all') {
      filter.status = String(query.status).trim().toLowerCase();
    }

    if (query.productId && isValidObjectId(String(query.productId))) {
      filter.product = query.productId;
    }

    if (query.search && typeof query.search === 'string' && query.search.trim()) {
      const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');

      const [matchingProducts, matchingUsers] = await Promise.all([
        Product.find({ $or: [{ name: regex }, { sku: regex }] }).select('_id'),
        User.find({ $or: [{ fullName: regex }, { email: regex }] }).select('_id')
      ]);

      filter.$or = [
        { comment: regex },
        { product: { $in: matchingProducts.map((p) => p._id) } },
        { user: { $in: matchingUsers.map((u) => u._id) } }
      ];
    }

    const [reviews, total] = await Promise.all([
      Review.find(filter)
        .populate('product', 'name slug sku')
        .populate('user', 'fullName email')
        .populate('moderatedBy', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter)
    ]);

    return {
      reviews: reviews.map(serializeReview),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasMore: page * limit < total
      }
    };
  }

  /**
   * Admin: Get single review details
   */
  async adminGetReviewById(reviewId) {
    if (!isValidObjectId(String(reviewId))) {
      throw new AppError('معرف التقييم غير صالح / Invalid review ID', 400);
    }

    const review = await Review.findById(reviewId)
      .populate('product', 'name slug sku')
      .populate('user', 'fullName email')
      .populate('moderatedBy', 'fullName email role');

    if (!review) {
      throw new AppError('التقييم غير موجود / Review not found', 404);
    }

    return serializeReview(review);
  }

  /**
   * Admin: Moderate review status (approved, pending, hidden, rejected) and recalculate rating
   */
  async adminModerateReview(adminUserId, reviewId, statusRaw) {
    if (!isValidObjectId(String(reviewId))) {
      throw new AppError('معرف التقييم غير صالح / Invalid review ID', 400);
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError('التقييم غير موجود / Review not found', 404);
    }

    review.status = statusRaw.trim().toLowerCase();
    review.moderatedBy = adminUserId;
    review.moderatedAt = new Date();
    await review.save();

    await recalculateProductRating(review.product);
    await review.populate([
      { path: 'product', select: 'name slug sku' },
      { path: 'user', select: 'fullName email' },
      { path: 'moderatedBy', select: 'fullName email role' }
    ]);

    return serializeReview(review);
  }

  /**
   * Admin: Delete any review and recalculate product rating
   */
  async adminDeleteReview(reviewId) {
    if (!isValidObjectId(String(reviewId))) {
      throw new AppError('معرف التقييم غير صالح / Invalid review ID', 400);
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      throw new AppError('التقييم غير موجود / Review not found', 404);
    }

    const productId = review.product;
    await Review.deleteOne({ _id: review._id });
    await recalculateProductRating(productId);
  }
}

export const reviewService = new ReviewService();
