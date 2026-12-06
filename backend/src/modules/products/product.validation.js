import { isValidUrlOrPath, isInteger } from '../../utils/validators.js';

export const validateCreateProduct = (body = {}) => {
  const {
    name,
    price,
    discountPrice,
    categoryId,
    category,
    stockQuantity,
    images,
    productType,
    status
  } = body;

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return 'اسم المنتج مطلوب ويجب ألا يقل عن حرفين / Product name is required (min 2 chars).';
  }
  if (name.trim().length > 200) {
    return 'اسم المنتج يجب ألا يتجاوز 200 حرف / Product name cannot exceed 200 characters.';
  }

  const catTarget = categoryId || category;
  if (!catTarget) {
    return 'القسم التابع له المنتج مطلوب / Product category is required.';
  }

  if (price === undefined || price === null || isNaN(Number(price)) || Number(price) <= 0) {
    return 'السعر الأساسي للمنتج مطلوب ويجب أن يكون رقماً أكبر من الصفر / Base price must be a valid positive number.';
  }

  if (discountPrice !== undefined && discountPrice !== null && discountPrice !== '') {
    if (isNaN(Number(discountPrice)) || Number(discountPrice) < 0) {
      return 'سعر الخصم يجب أن يكون رقماً غير سالب / Discount price cannot be negative.';
    }
    if (Number(discountPrice) >= Number(price)) {
      return 'سعر الخصم يجب أن يكون أقل تماماً من السعر الأساسي / Discount price must be strictly lower than base price.';
    }
  }

  if (stockQuantity !== undefined && stockQuantity !== null && stockQuantity !== '') {
    if (!isInteger(Number(stockQuantity)) || Number(stockQuantity) < 0) {
      return 'كمية المخزون يجب أن تكون رقماً صحيحاً غير سالب / Stock quantity must be a non-negative integer.';
    }
  }

  if (images !== undefined) {
    if (!Array.isArray(images)) {
      return 'الصور يجب أن تكون مصفوفة روابط / Images must be an array of URLs.';
    }
    if (images.length > 10) {
      return 'لا يمكن إضافة أكثر من 10 صور للمنتج الواحد / Maximum 10 images allowed.';
    }
    for (const url of images) {
      if (typeof url !== 'string' || !isValidUrlOrPath(url)) {
        return `رابط الصورة غير صالح: ${url} / Invalid image URL: ${url}`;
      }
    }
  }

  if (productType && !['book', 'stationery', 'supply', 'gift', 'service'].includes(productType)) {
    return 'نوع المنتج غير صالح / Invalid product type.';
  }

  if (status && !['active', 'draft', 'out_of_stock', 'archived'].includes(status)) {
    return 'حالة المنتج غير صالحة / Invalid product status.';
  }

  return null;
};

export const validateUpdateProduct = (body = {}) => {
  const {
    name,
    price,
    discountPrice,
    stockQuantity,
    images,
    productType,
    status
  } = body;

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 200)) {
    return 'اسم المنتج يجب أن يكون بين حرفين و 200 حرف / Product name must be between 2 and 200 chars.';
  }

  if (price !== undefined && (isNaN(Number(price)) || Number(price) <= 0)) {
    return 'السعر الأساسي للمنتج يجب أن يكون أكبر من الصفر / Base price must be greater than zero.';
  }

  if (discountPrice !== undefined && discountPrice !== null && discountPrice !== '') {
    if (isNaN(Number(discountPrice)) || Number(discountPrice) < 0) {
      return 'سعر الخصم لا يمكن أن يكون سالباً / Discount price cannot be negative.';
    }
    if (price !== undefined && Number(discountPrice) >= Number(price)) {
      return 'سعر الخصم يجب أن يكون أقل تماماً من السعر الأساسي / Discount price must be lower than base price.';
    }
  }

  if (stockQuantity !== undefined && stockQuantity !== null && stockQuantity !== '') {
    if (!isInteger(Number(stockQuantity)) || Number(stockQuantity) < 0) {
      return 'كمية المخزون يجب أن تكون رقماً صحيحاً غير سالب / Stock quantity must be a non-negative integer.';
    }
  }

  if (images !== undefined) {
    if (!Array.isArray(images)) {
      return 'الصور يجب أن تكون مصفوفة روابط / Images must be an array of URLs.';
    }
    if (images.length > 10) {
      return 'لا يمكن إضافة أكثر من 10 صور للمنتج / Maximum 10 images allowed.';
    }
    for (const url of images) {
      if (typeof url !== 'string' || !isValidUrlOrPath(url)) {
        return `رابط الصورة غير صالح: ${url} / Invalid image URL: ${url}`;
      }
    }
  }

  if (productType !== undefined && !['book', 'stationery', 'supply', 'gift', 'service'].includes(productType)) {
    return 'نوع المنتج غير صالح / Invalid product type.';
  }

  if (status !== undefined && !['active', 'draft', 'out_of_stock', 'archived'].includes(status)) {
    return 'حالة المنتج غير صالحة / Invalid product status.';
  }

  return null;
};
