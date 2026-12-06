import mongoose from 'mongoose';
import { Review } from './review.model.js';
import { Product } from '../products/product.model.js';

/**
 * Reusable Rating Aggregation Service
 *
 * Computes ratingAverage and reviewsCount strictly from source `approved` Review documents
 * and persists the updated aggregates onto the Product document.
 */
export const recalculateProductRating = async (productId) => {
  const objectId = new mongoose.Types.ObjectId(String(productId));

  const stats = await Review.aggregate([
    {
      $match: {
        product: objectId,
        status: 'approved'
      }
    },
    {
      $group: {
        _id: '$product',
        reviewsCount: { $sum: 1 },
        ratingAverage: { $avg: '$rating' }
      }
    }
  ]);

  const reviewsCount = stats.length > 0 ? stats[0].reviewsCount : 0;
  const ratingAverage =
    stats.length > 0 ? Math.round(stats[0].ratingAverage * 100) / 100 : 0;

  await Product.findByIdAndUpdate(objectId, {
    $set: {
      ratingAverage,
      reviewsCount
    }
  });

  return { ratingAverage, reviewsCount };
};
