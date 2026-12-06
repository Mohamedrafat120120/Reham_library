import { categoryService } from './category.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

/**
 * Public: Get published categories
 * GET /api/v1/categories
 */
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories({
    group: req.query.group,
    featured: req.query.featured,
    activeOnly: req.query.all !== 'true' // Default to activeOnly true for public
  });

  res.status(200).json({
    status: 'success',
    results: categories.length,
    data: {
      categories
    }
  });
});

/**
 * Public: Get category by slug or code
 * GET /api/v1/categories/:slug
 */
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryBySlugOrIdentifier(req.params.slug);

  res.status(200).json({
    status: 'success',
    data: {
      category
    }
  });
});

/**
 * Admin: Get all categories (including inactive)
 * GET /api/v1/admin/categories
 */
export const adminGetCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories({
    group: req.query.group,
    featured: req.query.featured,
    activeOnly: false // Admin can see all categories
  });

  res.status(200).json({
    status: 'success',
    results: categories.length,
    data: {
      categories
    }
  });
});

/**
 * Admin: Get category by ID
 * GET /api/v1/admin/categories/:id
 */
export const adminGetCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryBySlugOrIdentifier(req.params.id);

  res.status(200).json({
    status: 'success',
    data: {
      category
    }
  });
});

/**
 * Admin: Create category
 * POST /api/v1/admin/categories
 */
export const adminCreateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);

  res.status(201).json({
    status: 'success',
    message: 'تم إنشاء القسم بنجاح / Category created successfully',
    data: {
      category
    }
  });
});

/**
 * Admin: Update category
 * PATCH /api/v1/admin/categories/:id
 */
export const adminUpdateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    message: 'تم تحديث القسم بنجاح / Category updated successfully',
    data: {
      category
    }
  });
});

/**
 * Admin: Delete category (safe check)
 * DELETE /api/v1/admin/categories/:id
 */
export const adminDeleteCategory = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'تم حذف القسم بنجاح / Category deleted successfully',
    data: result
  });
});
