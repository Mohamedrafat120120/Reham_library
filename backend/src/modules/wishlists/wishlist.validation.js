import { isValidObjectId } from '../carts/cart.validation.js';

/**
 * Validate POST /api/v1/wishlist/items payload
 */
export const validateAddToWishlist = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }

  const { productId } = body;

  if (!productId || !isValidObjectId(String(productId))) {
    return 'معرف المنتج غير صالح / Valid productId is required';
  }

  return null;
};

/**
 * Validate optional body for POST /api/v1/wishlist/items/:productId/move-to-cart
 */
export const validateMoveToCart = (body) => {
  if (!body || typeof body !== 'object') {
    return null; // Body is optional (defaults to quantity = 1)
  }

  const { quantity } = body;
  if (quantity !== undefined) {
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
      return 'الكمية يجب أن تكون رقماً صحيحاً أكبر من صفر / Quantity must be a positive integer (>= 1)';
    }
    if (quantity > 100) {
      return 'الحد الأقصى للكمية هو 100 قطعة / Quantity cannot exceed 100';
    }
  }

  return null;
};
