import mongoose from 'mongoose';
import { Product } from './product.model.js';
import { Category } from '../categories/category.model.js';
import { serializeStoreProduct, serializeAdminProduct } from './product.serializer.js';
import { AppError } from '../../utils/AppError.js';

class ProductService {
  /**
   * Helper to generate a clean URL-friendly slug
   */
  generateSlug(name = '') {
    const base = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    return `${base || 'product'}-${randomSuffix}`;
  }

  /**
   * Helper to generate a standardized SKU
   */
  generateSku() {
    return `RHM-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  /**
   * Resolves category reference (accepts ObjectId, code, or slug)
   */
  async resolveCategory(identifier) {
    if (!identifier) return null;
    const clean = String(identifier).trim();

    const query = [
      { code: clean.toLowerCase() },
      { slug: clean.toLowerCase() },
      { aliases: clean.toLowerCase() }
    ];

    if (mongoose.isValidObjectId(clean)) {
      query.push({ _id: clean });
    }

    return await Category.findOne({ $or: query });
  }

  /**
   * Public Store: Get filtered, sorted, paginated products
   */
  async getStoreProducts(queryParams = {}) {
    const {
      search = '',
      category = 'all',
      subcategory = '',
      productType = '',
      sort = 'newest',
      minPrice = 0,
      maxPrice = Infinity,
      inStockOnly = 'false',
      featured = '',
      page = 1,
      limit = 12
    } = queryParams;

    // Public store strictly queries published/active products
    const filter = { status: 'active' };

    // Search query
    if (search && search.trim() !== '') {
      const q = search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { author: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
        { 'specifications.publisher': { $regex: q, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && category !== 'all') {
      const catDoc = await this.resolveCategory(category);
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        // If unknown category requested, return empty list gracefully
        return {
          books: [],
          products: [],
          total: 0,
          page: Number(page),
          limit: Number(limit),
          totalPages: 0,
          hasMore: false
        };
      }
    }

    // Subcategory filter
    if (subcategory && subcategory.trim() !== '') {
      filter.subcategory = subcategory.trim();
    }

    // Product type filter
    if (productType && productType.trim() !== '') {
      filter.productType = productType.trim();
    }

    // Featured filter
    if (featured === 'true' || featured === true) {
      filter.isFeatured = true;
    }

    // In-stock filter
    if (inStockOnly === 'true' || inStockOnly === true) {
      filter.$or = [
        { stockQuantity: { $gt: 0 } },
        { trackInventory: false }
      ];
    }

    // Price range filter
    const parsedMin = Math.max(0, Number(minPrice) || 0);
    const parsedMax = maxPrice !== Infinity && maxPrice !== '' ? Number(maxPrice) : 999999;
    filter.price = { $gte: parsedMin, $lte: parsedMax };

    // Sorting
    let sortObj = { createdAt: -1 };
    switch (sort) {
      case 'price_asc':
        sortObj = { price: 1 };
        break;
      case 'price_desc':
        sortObj = { price: -1 };
        break;
      case 'rating':
        sortObj = { rating: -1, reviewsCount: -1 };
        break;
      case 'bestseller':
        sortObj = { isBestSeller: -1, reviewsCount: -1 };
        break;
      case 'newest':
      default:
        sortObj = { isNewArrival: -1, createdAt: -1 };
        break;
    }

    // Safe Pagination bounds
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (safePage - 1) * safeLimit;

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .populate('category', 'name nameEn slug code icon')
        .sort(sortObj)
        .skip(skip)
        .limit(safeLimit)
    ]);

    const totalPages = Math.ceil(total / safeLimit);
    const serialized = products.map(serializeStoreProduct);

    return {
      books: serialized, // For Store BookService compatibility
      products: serialized,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
      hasMore: safePage < totalPages
    };
  }

  /**
   * Public Store: Get single product by ID or Slug
   */
  async getProductByIdOrSlug(idOrSlug) {
    if (!idOrSlug) {
      throw new AppError('معرف المنتج مطلوب / Product identifier is required', 400);
    }

    const query = [{ slug: idOrSlug.trim().toLowerCase() }];
    if (mongoose.isValidObjectId(idOrSlug.trim())) {
      query.push({ _id: idOrSlug.trim() });
    }

    const product = await Product.findOne({
      $or: query,
      status: 'active'
    }).populate('category', 'name nameEn slug code icon');

    if (!product) {
      throw new AppError('المنتج المطلوب غير متوفر أو تم حذفه / Product not found or inactive', 404);
    }

    return serializeStoreProduct(product);
  }

  /**
   * Public Store: Get featured products
   */
  async getFeaturedProducts(limit = 10) {
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
    const products = await Product.find({
      status: 'active',
      isFeatured: true
    })
      .populate('category', 'name nameEn slug code icon')
      .sort({ createdAt: -1 })
      .limit(safeLimit);

    const serialized = products.map(serializeStoreProduct);
    return {
      books: serialized,
      products: serialized,
      count: serialized.length
    };
  }

  /**
   * Admin: Get all products with full administrative metrics
   */
  async adminGetProducts(queryParams = {}) {
    const {
      search = '',
      category = 'all',
      status = 'all',
      page = 1,
      limit = 20,
      sort = 'newest'
    } = queryParams;

    const filter = {};

    // Search query (matches name, SKU, description, author)
    if (search && search.trim() !== '') {
      const q = search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
        { author: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && category !== 'all') {
      const catDoc = await this.resolveCategory(category);
      if (catDoc) {
        filter.category = catDoc._id;
      }
    }

    // Status filter
    if (status && status !== 'all') {
      if (status === 'low_stock') {
        filter.stockQuantity = { $lte: 5, $gt: 0 };
        filter.trackInventory = true;
      } else if (status === 'out_of_stock') {
        filter.$or = [
          { stockQuantity: 0, trackInventory: true },
          { status: 'out_of_stock' }
        ];
      } else {
        filter.status = status;
      }
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'stock_asc') sortObj = { stockQuantity: 1 };

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .populate('category', 'name nameEn slug code')
        .sort(sortObj)
        .skip(skip)
        .limit(safeLimit)
    ]);

    const totalPages = Math.ceil(total / safeLimit);
    const serialized = products.map(serializeAdminProduct);

    return {
      products: serialized,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
      hasMore: safePage < totalPages
    };
  }

  /**
   * Admin: Get single product by ID
   */
  async adminGetProductById(id) {
    const query = [];
    if (mongoose.isValidObjectId(id)) {
      query.push({ _id: id });
    }
    query.push({ slug: id });

    const product = await Product.findOne({ $or: query }).populate('category', 'name nameEn slug code');
    if (!product) {
      throw new AppError('المنتج غير موجود / Product not found', 404);
    }
    return serializeAdminProduct(product);
  }

  /**
   * Admin: Create new product
   */
  async adminCreateProduct(data) {
    const catDoc = await this.resolveCategory(data.categoryId || data.category);
    if (!catDoc) {
      throw new AppError('القسم المحدد غير موجود / The specified category does not exist', 400);
    }

    const price = Number(data.price);
    const discountPrice =
      data.discountPrice !== undefined && data.discountPrice !== null && data.discountPrice !== ''
        ? Number(data.discountPrice)
        : null;

    if (discountPrice !== null && discountPrice >= price) {
      throw new AppError('سعر الخصم يجب أن يكون أقل من السعر الأساسي / Discount price must be strictly lower than base price', 400);
    }

    const slug = data.slug ? this.generateSlug(data.slug) : this.generateSlug(data.name);
    const sku = data.sku ? data.sku.trim().toUpperCase() : this.generateSku();

    // Prevent duplicate SKU
    if (sku) {
      const existingSku = await Product.findOne({ sku });
      if (existingSku) {
        throw new AppError('كود الـ SKU هذا مستخدم بالفعل لمنتج آخر / This SKU is already in use', 409);
      }
    }

    const images = Array.isArray(data.images) && data.images.length > 0
      ? data.images.filter((img) => img && typeof img === 'string' && img.trim() !== '')
      : (data.image ? [data.image.trim()] : ['https://images.unsplash.com/photo-1585336261026-77884d436a5a?auto=format&fit=crop&w=600&q=80']);

    const newProduct = await Product.create({
      name: data.name.trim(),
      nameEn: (data.nameEn || '').trim(),
      slug,
      sku,
      productType: data.productType || 'stationery',
      description: (data.description || '').trim(),
      images,
      price,
      discountPrice,
      category: catDoc._id,
      categoryCode: catDoc.code,
      categoryName: catDoc.name,
      subcategory: (data.subcategory || '').trim(),
      stockQuantity: Number(data.stockQuantity) || 0,
      lowStockThreshold: data.lowStockThreshold !== undefined ? Number(data.lowStockThreshold) : 5,
      trackInventory: data.trackInventory !== undefined ? Boolean(data.trackInventory) : true,
      status: data.status || 'active',
      author: (data.author || data.specifications?.author || '').trim(),
      specifications: data.specifications || null,
      badge: (data.badge || '').trim(),
      isFeatured: Boolean(data.isFeatured),
      isBestSeller: Boolean(data.isBestSeller),
      isNewArrival: Boolean(data.isNewArrival)
    });

    const populated = await Product.findById(newProduct._id).populate('category', 'name nameEn slug code');
    return serializeAdminProduct(populated);
  }

  /**
   * Admin: Update product
   */
  async adminUpdateProduct(id, data) {
    const query = [];
    if (mongoose.isValidObjectId(id)) {
      query.push({ _id: id });
    }
    query.push({ slug: id });

    const product = await Product.findOne({ $or: query });
    if (!product) {
      throw new AppError('المنتج المراد تعديله غير موجود / Product not found', 404);
    }

    // Category update
    if (data.categoryId || data.category) {
      const catDoc = await this.resolveCategory(data.categoryId || data.category);
      if (!catDoc) {
        throw new AppError('القسم المحدد غير موجود / The specified category does not exist', 400);
      }
      product.category = catDoc._id;
      product.categoryCode = catDoc.code;
      product.categoryName = catDoc.name;
    }

    // Pricing update & cross-validation
    const newPrice = data.price !== undefined ? Number(data.price) : product.price;
    const newDiscount =
      data.discountPrice !== undefined
        ? (data.discountPrice === null || data.discountPrice === '' ? null : Number(data.discountPrice))
        : product.discountPrice;

    if (newDiscount !== null && newDiscount !== undefined && newDiscount >= newPrice) {
      throw new AppError('سعر الخصم يجب أن يكون أقل من السعر الأساسي / Discount price must be lower than base price', 400);
    }

    if (data.price !== undefined) product.price = newPrice;
    if (data.discountPrice !== undefined) product.discountPrice = newDiscount;

    // SKU uniqueness
    if (data.sku && data.sku.trim().toUpperCase() !== product.sku) {
      const cleanSku = data.sku.trim().toUpperCase();
      const existingSku = await Product.findOne({ sku: cleanSku, _id: { $ne: product._id } });
      if (existingSku) {
        throw new AppError('كود الـ SKU هذا مستخدم بالفعل لمنتج آخر / This SKU is already in use', 409);
      }
      product.sku = cleanSku;
    }

    if (data.name) product.name = data.name.trim();
    if (data.nameEn !== undefined) product.nameEn = data.nameEn.trim();
    if (data.description !== undefined) product.description = data.description.trim();
    if (data.subcategory !== undefined) product.subcategory = data.subcategory.trim();
    if (data.productType !== undefined) product.productType = data.productType;
    if (data.stockQuantity !== undefined) product.stockQuantity = Number(data.stockQuantity);
    if (data.lowStockThreshold !== undefined) product.lowStockThreshold = Number(data.lowStockThreshold);
    if (data.trackInventory !== undefined) product.trackInventory = Boolean(data.trackInventory);
    if (data.status !== undefined) product.status = data.status;
    if (data.isFeatured !== undefined) product.isFeatured = Boolean(data.isFeatured);
    if (data.isBestSeller !== undefined) product.isBestSeller = Boolean(data.isBestSeller);
    if (data.isNewArrival !== undefined) product.isNewArrival = Boolean(data.isNewArrival);
    if (data.author !== undefined) product.author = data.author.trim();
    if (data.badge !== undefined) product.badge = data.badge.trim();
    if (data.specifications !== undefined) product.specifications = data.specifications;

    if (Array.isArray(data.images) && data.images.length > 0) {
      product.images = data.images.filter((img) => img && typeof img === 'string' && img.trim() !== '');
    }

    await product.save();

    const populated = await Product.findById(product._id).populate('category', 'name nameEn slug code');
    return serializeAdminProduct(populated);
  }

  /**
   * Admin: Delete product
   */
  async adminDeleteProduct(id) {
    const query = [];
    if (mongoose.isValidObjectId(id)) {
      query.push({ _id: id });
    }
    query.push({ slug: id });

    const product = await Product.findOne({ $or: query });
    if (!product) {
      throw new AppError('المنتج المراد حذفه غير موجود / Product not found', 404);
    }

    await Product.deleteOne({ _id: product._id });

    return {
      success: true,
      deletedId: product._id,
      deletedName: product.name
    };
  }
}

export const productService = new ProductService();
export default productService;
