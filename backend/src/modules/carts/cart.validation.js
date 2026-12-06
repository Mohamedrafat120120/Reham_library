import mongoose from 'mongoose';

/**
 * Validate MongoDB ObjectId string
 */
export const isValidObjectId = (id) => {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
};

/**
 * Validate POST /api/v1/cart/items payload
 */
export const validateAddToCart = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }

  const { productId, quantity } = body;

  if (!productId || !isValidObjectId(String(productId))) {
    return 'معرف المنتج غير صالح / Valid productId is required';
  }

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

/**
 * Validate PATCH /api/v1/cart/items/:productId payload
 */
export const validateUpdateCartItem = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }

  const { quantity } = body;

  if (quantity === undefined || quantity === null) {
    return 'الكمية مطلوبة / Quantity is required';
  }

  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
    return 'الكمية يجب أن تكون رقماً صحيحاً أكبر من صفر / Quantity must be a positive integer (>= 1)';
  }

  if (quantity > 100) {
    return 'الحد الأقصى للكمية هو 100 قطعة / Quantity cannot exceed 100';
  }

  return null;
};
