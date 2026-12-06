/**
 * Product Serializers / Compatibility Adapters
 * 
 * Bridges canonical MongoDB schema:
 *   { price: Number, discountPrice: Number }
 * 
 * With:
 * 1. Storefront expectations:
 *    - `price`: Effective selling price (discountPrice ?? price)
 *    - `oldPrice`: Base original price when discounted (price if discountPrice exists, else null)
 *    - `title`: Product name
 *    - `cover`: Primary image URL
 *    - `gallery`: Array of image URLs
 *    - `inStock`: Availability boolean
 * 
 * 2. Admin Dashboard expectations:
 *    - `price`: Base original price
 *    - `discountPrice`: Discounted price (null if not discounted)
 *    - `stockQuantity`: Current inventory
 *    - `status`: Lifecycle state
 */

export const serializeStoreProduct = (productDoc) => {
  if (!productDoc) return null;
  const p = typeof productDoc.toObject === 'function' ? productDoc.toObject() : productDoc;

  const hasDiscount = p.discountPrice !== null && p.discountPrice !== undefined && p.discountPrice < p.price;
  const effectivePrice = hasDiscount ? p.discountPrice : p.price;
  const oldPrice = hasDiscount ? p.price : null;
  const discountPercentage = hasDiscount ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;

  const primaryImage = Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : '';
  const gallery = Array.isArray(p.images) ? p.images : [];

  const categoryObj = p.category && typeof p.category === 'object' ? p.category : null;
  const categoryId = p.categoryCode || categoryObj?.code || (categoryObj?._id ? categoryObj._id.toString() : '');
  const categoryName = p.categoryName || categoryObj?.name || '';

  return {
    id: p._id ? p._id.toString() : p.slug,
    _id: p._id ? p._id.toString() : undefined,
    slug: p.slug,
    title: p.name,
    name: p.name,
    nameEn: p.nameEn || '',
    sku: p.sku || '',
    price: effectivePrice,
    oldPrice,
    effectivePrice,
    discountPercentage,
    isSpecialOffer: hasDiscount,
    rating: p.ratingAverage ?? p.rating ?? 0,
    ratingAverage: p.ratingAverage ?? p.rating ?? 0,
    reviewsCount: p.reviewsCount || 0,
    cover: primaryImage,
    gallery,
    images: gallery,
    stock: p.stockQuantity ?? 0,
    stockQuantity: p.stockQuantity ?? 0,
    inStock: (p.stockQuantity ?? 0) > 0 || p.trackInventory === false,
    isFeatured: Boolean(p.isFeatured),
    isBestSeller: Boolean(p.isBestSeller),
    isNewArrival: Boolean(p.isNewArrival),
    badge: p.badge || (hasDiscount ? 'عرض خاص' : (p.isBestSeller ? 'الأكثر طلباً' : (p.isNewArrival ? 'وصل حديثاً' : ''))),
    description: p.description || '',
    categoryId,
    categoryName,
    subcategory: p.subcategory || '',
    productType: p.productType || 'other',
    specifications: p.specifications || {},
    author: p.author || p.specifications?.author || '',
    publisher: p.specifications?.publisher || ''
  };
};

export const serializeAdminProduct = (productDoc) => {
  if (!productDoc) return null;
  const p = typeof productDoc.toObject === 'function' ? productDoc.toObject() : productDoc;

  const categoryObj = p.category && typeof p.category === 'object' ? p.category : null;
  const categoryId = categoryObj?._id ? categoryObj._id.toString() : (p.category ? p.category.toString() : (p.categoryCode || ''));
  const categoryName = p.categoryName || categoryObj?.name || '';
  const categoryCode = p.categoryCode || categoryObj?.code || '';

  const images = Array.isArray(p.images) ? p.images : [];
  const primaryImage = images.length > 0 ? images[0] : '';

  return {
    id: p._id ? p._id.toString() : p.slug,
    _id: p._id ? p._id.toString() : undefined,
    name: p.name,
    nameEn: p.nameEn || '',
    slug: p.slug,
    sku: p.sku || '',
    description: p.description || '',
    price: p.price,
    discountPrice: p.discountPrice !== undefined ? p.discountPrice : null,
    images,
    image: primaryImage,
    categoryId,
    categoryCode,
    categoryName,
    subcategory: p.subcategory || '',
    stockQuantity: p.stockQuantity ?? 0,
    lowStockThreshold: p.lowStockThreshold ?? 5,
    trackInventory: p.trackInventory !== false,
    productType: p.productType || 'stationery',
    status: p.status || 'active',
    isFeatured: Boolean(p.isFeatured),
    isBestSeller: Boolean(p.isBestSeller),
    isNewArrival: Boolean(p.isNewArrival),
    rating: p.ratingAverage ?? p.rating ?? 0,
    ratingAverage: p.ratingAverage ?? p.rating ?? 0,
    reviewsCount: p.reviewsCount || 0,
    specifications: p.specifications || {},
    author: p.author || p.specifications?.author || '',
    createdAt: p.createdAt,
    updatedAt: p.updatedAt
  };
};
