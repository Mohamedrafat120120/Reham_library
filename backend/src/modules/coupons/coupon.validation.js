import mongoose from 'mongoose';
import { COUPON_DISCOUNT_TYPES } from './coupon.model.js';

export const isValidObjectId = (id) => {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
};

/**
 * Validate POST /api/v1/admin/coupons payload
 */
export const validateCreateCoupon = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }

  const {
    code,
    discountType,
    discountValue,
    maxDiscountAmount,
    minOrderAmount,
    usageLimit,
    perUserLimit,
    startsAt,
    expiresAt,
    applicableCategories,
    applicableProducts
  } = body;

  if (!code || typeof code !== 'string' || code.trim().length < 3 || code.trim().length > 32) {
    return 'كود الخصم مطلوب (بين 3 و32 حرفاً) / Coupon code must be between 3 and 32 characters';
  }

  if (!/^[A-Za-z0-9_-]+$/.test(code.trim())) {
    return 'كود الخصم يجب أن يحتوي على حروف إنجليزية وأرقام وشرطات فقط / Invalid coupon code characters';
  }

  if (!discountType || !COUPON_DISCOUNT_TYPES.includes(discountType)) {
    return `نوع الخصم غير صالح، يجب أن يكون: ${COUPON_DISCOUNT_TYPES.join(' أو ')}`;
  }

  if (typeof discountValue !== 'number' || Number.isNaN(discountValue) || discountValue <= 0) {
    return 'قيمة الخصم يجب أن تكون أكبر من صفر / Discount value must be greater than 0';
  }

  if (discountType === 'percentage' && discountValue > 100) {
    return 'نسبة الخصم لا يمكن أن تتجاوز 100% / Percentage discount cannot exceed 100%';
  }

  if (maxDiscountAmount !== undefined && maxDiscountAmount !== null) {
    if (typeof maxDiscountAmount !== 'number' || maxDiscountAmount < 0) {
      return 'الحد الأقصى للخصم لا يمكن أن يكون سالباً / maxDiscountAmount cannot be negative';
    }
  }

  if (minOrderAmount !== undefined && (typeof minOrderAmount !== 'number' || minOrderAmount < 0)) {
    return 'الحد الأدنى للطلب لا يمكن أن يكون سالباً / minOrderAmount cannot be negative';
  }

  if (usageLimit !== undefined && usageLimit !== null) {
    if (!Number.isInteger(usageLimit) || usageLimit < 1) {
      return 'الحد الأقصى للاستخدام يجب أن يكون رقماً صحيحاً >= 1 / usageLimit must be an integer >= 1';
    }
  }

  if (perUserLimit !== undefined) {
    if (!Number.isInteger(perUserLimit) || perUserLimit < 1) {
      return 'حد الاستخدام لكل عميل يجب أن يكون رقماً صحيحاً >= 1 / perUserLimit must be an integer >= 1';
    }
  }

  if (!expiresAt) {
    return 'تاريخ انتهاء الكوبون مطلوب / expiresAt is required';
  }

  const startDate = startsAt ? new Date(startsAt) : new Date();
  const expireDate = new Date(expiresAt);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(expireDate.getTime())) {
    return 'تاريخ البداية أو الانتهاء غير صالح / Invalid startsAt or expiresAt date';
  }

  if (expireDate.getTime() <= startDate.getTime()) {
    return 'تاريخ الانتهاء يجب أن يكون بعد تاريخ البداية / expiresAt must be strictly after startsAt';
  }

  if (applicableCategories !== undefined) {
    if (!Array.isArray(applicableCategories) || !applicableCategories.every((id) => isValidObjectId(String(id)))) {
      return 'معرفات التصنيفات المحددة غير صالحة / Invalid applicableCategories IDs';
    }
  }

  if (applicableProducts !== undefined) {
    if (!Array.isArray(applicableProducts) || !applicableProducts.every((id) => isValidObjectId(String(id)))) {
      return 'معرفات المنتجات المحددة غير صالحة / Invalid applicableProducts IDs';
    }
  }

  return null;
};

/**
 * Validate PATCH /api/v1/admin/coupons/:id payload
 */
export const validateUpdateCoupon = (body) => {
  if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
    return 'Update payload is required';
  }

  const {
    code,
    discountType,
    discountValue,
    maxDiscountAmount,
    minOrderAmount,
    usageLimit,
    perUserLimit,
    startsAt,
    expiresAt,
    applicableCategories,
    applicableProducts
  } = body;

  if (code !== undefined) {
    if (typeof code !== 'string' || code.trim().length < 3 || code.trim().length > 32 || !/^[A-Za-z0-9_-]+$/.test(code.trim())) {
      return 'كود الخصم غير صالح / Invalid coupon code';
    }
  }

  if (discountType !== undefined && !COUPON_DISCOUNT_TYPES.includes(discountType)) {
    return `نوع الخصم غير صالح / discountType must be ${COUPON_DISCOUNT_TYPES.join(' or ')}`;
  }

  if (discountValue !== undefined) {
    if (typeof discountValue !== 'number' || Number.isNaN(discountValue) || discountValue <= 0) {
      return 'قيمة الخصم يجب أن تكون أكبر من صفر / Discount value must be > 0';
    }
    if (discountType === 'percentage' && discountValue > 100) {
      return 'نسبة الخصم لا يمكن أن تتجاوز 100% / Percentage discount cannot exceed 100%';
    }
  }

  if (maxDiscountAmount !== undefined && maxDiscountAmount !== null && (typeof maxDiscountAmount !== 'number' || maxDiscountAmount < 0)) {
    return 'maxDiscountAmount cannot be negative';
  }

  if (minOrderAmount !== undefined && (typeof minOrderAmount !== 'number' || minOrderAmount < 0)) {
    return 'minOrderAmount cannot be negative';
  }

  if (usageLimit !== undefined && usageLimit !== null && (!Number.isInteger(usageLimit) || usageLimit < 1)) {
    return 'usageLimit must be an integer >= 1';
  }

  if (perUserLimit !== undefined && (!Number.isInteger(perUserLimit) || perUserLimit < 1)) {
    return 'perUserLimit must be an integer >= 1';
  }

  if (startsAt !== undefined && Number.isNaN(new Date(startsAt).getTime())) {
    return 'Invalid startsAt date';
  }

  if (expiresAt !== undefined && Number.isNaN(new Date(expiresAt).getTime())) {
    return 'Invalid expiresAt date';
  }

  if (startsAt !== undefined && expiresAt !== undefined) {
    if (new Date(expiresAt).getTime() <= new Date(startsAt).getTime()) {
      return 'expiresAt must be strictly after startsAt';
    }
  }

  if (applicableCategories !== undefined && (!Array.isArray(applicableCategories) || !applicableCategories.every((id) => isValidObjectId(String(id))))) {
    return 'Invalid applicableCategories IDs';
  }

  if (applicableProducts !== undefined && (!Array.isArray(applicableProducts) || !applicableProducts.every((id) => isValidObjectId(String(id))))) {
    return 'Invalid applicableProducts IDs';
  }

  return null;
};

/**
 * Validate POST /api/v1/cart/coupon payload
 */
export const validateApplyCoupon = (body) => {
  if (!body || typeof body !== 'object') {
    return 'Request body is required';
  }
  const { code } = body;
  if (!code || typeof code !== 'string' || !code.trim()) {
    return 'يرجى إدخال كود الخصم / Coupon code is required';
  }
  return null;
};
