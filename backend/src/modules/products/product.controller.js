import { productService } from './product.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Public: Get published products (search, filter, sort, paginate)
 * GET /api/v1/products
 */
export const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getStoreProducts(req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Public: Get single product details by ID or slug
 * GET /api/v1/products/:id
 */
export const getProductDetails = asyncHandler(async (req, res) => {
  const product = await productService.getProductByIdOrSlug(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      product,
      book: product // For Store BookDetailsPage compatibility
    }
  });
});

/**
 * Public: Get featured products
 * GET /api/v1/products/featured
 */
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const result = await productService.getFeaturedProducts(req.query.limit);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Public: Get products in a specific category by category slug
 * GET /api/v1/products/category/:slug
 */
export const getProductsByCategory = asyncHandler(async (req, res) => {
  const result = await productService.getStoreProducts({
    ...req.query,
    category: req.params.slug
  });

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Admin: Get all products (with status, stock filters, pagination)
 * GET /api/v1/admin/products
 */
export const adminGetProducts = asyncHandler(async (req, res) => {
  const result = await productService.adminGetProducts(req.query);

  res.status(200).json({
    status: 'success',
    ...result
  });
});

/**
 * Admin: Get product details by ID
 * GET /api/v1/admin/products/:id
 */
export const adminGetProductById = asyncHandler(async (req, res) => {
  const product = await productService.adminGetProductById(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      product
    }
  });
});

/**
 * Admin: Create new product
 * POST /api/v1/admin/products
 */
export const adminCreateProduct = asyncHandler(async (req, res) => {
  const product = await productService.adminCreateProduct(req.body);

  res.status(201).json({
    status: 'success',
    message: 'تم إضافة المنتج بنجاح / Product created successfully',
    data: {
      product
    }
  });
});

/**
 * Admin: Update product
 * PATCH /api/v1/admin/products/:id
 */
export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const product = await productService.adminUpdateProduct(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث المنتج بنجاح / Product updated successfully',
    data: {
      product
    }
  });
});

/**
 * Admin: Delete product
 * DELETE /api/v1/admin/products/:id
 */
export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.adminDeleteProduct(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'تم حذف المنتج بنجاح / Product deleted successfully',
    data: result
  });
});
