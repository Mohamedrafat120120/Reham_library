import mongoose from 'mongoose';
import { Category } from './category.model.js';
import { Product } from '../products/product.model.js';
import { AppError } from '../../utils/AppError.js';

class CategoryService {
  /**
   * Helper to generate a clean kebab-case slug
   */
  generateSlug(text = '') {
    return text
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  /**
   * Helper to generate a clean snake_case code
   */
  generateCode(text = '') {
    return text
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/(^_|_$)/g, '');
  }

  /**
   * Get all categories for Store and Admin
   */
  async getAllCategories(options = {}) {
    const { group, featured, activeOnly = true } = options;
    const filter = {};

    if (activeOnly) {
      filter.isActive = true;
    }
    if (group) {
      filter.group = group;
    }
    if (featured !== undefined) {
      filter.isFeatured = featured === 'true' || featured === true;
    }

    const categories = await Category.find(filter).sort({ order: 1, createdAt: 1 });

    // Aggregate product counts per category for Store badge displays
    const categoryIds = categories.map((c) => c._id);
    const counts = await Product.aggregate([
      { $match: { category: { $in: categoryIds }, status: 'active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));

    return categories.map((cat) => {
      const plain = cat.toObject();
      return {
        ...plain,
        id: plain.code || plain.slug,
        count: countMap.get(cat._id.toString()) || 0,
        featured: plain.isFeatured
      };
    });
  }

  /**
   * Get category by slug, code, alias, or ObjectId
   */
  async getCategoryBySlugOrIdentifier(identifier) {
    if (!identifier || typeof identifier !== 'string') {
      throw new AppError('معرف القسم مطلوب / Category identifier is required', 400);
    }

    const clean = identifier.trim().toLowerCase();
    const query = [
      { slug: clean },
      { code: clean },
      { aliases: clean }
    ];

    if (mongoose.isValidObjectId(clean)) {
      query.push({ _id: clean });
    }

    const category = await Category.findOne({ $or: query });
    if (!category) {
      throw new AppError('القسم المطلوب غير موجود / Category not found', 404);
    }

    const count = await Product.countDocuments({ category: category._id, status: 'active' });
    const plain = category.toObject();

    return {
      ...plain,
      id: plain.code || plain.slug,
      count,
      featured: plain.isFeatured
    };
  }

  /**
   * Admin: Create new category
   */
  async createCategory(data) {
    const name = data.name.trim();
    const nameEn = data.nameEn.trim();

    const slug = data.slug ? this.generateSlug(data.slug) : this.generateSlug(nameEn);
    const code = data.code ? this.generateCode(data.code) : this.generateCode(nameEn);

    // Duplicate checks
    const existing = await Category.findOne({ $or: [{ slug }, { code }] });
    if (existing) {
      const conflictField = existing.slug === slug ? 'slug' : 'code';
      throw new AppError(`هذا الـ ${conflictField} مستخدم بالفعل لقسم آخر / A category with this ${conflictField} already exists.`, 409);
    }

    const newCategory = await Category.create({
      code,
      slug,
      name,
      nameEn,
      shortName: (data.shortName || '').trim(),
      description: (data.description || '').trim(),
      image: (data.image || '').trim(),
      icon: (data.icon || 'BookOpen').trim(),
      subcategories: Array.isArray(data.subcategories) ? data.subcategories : [],
      group: data.group || 'school_office',
      order: Number(data.order) || 0,
      isFeatured: Boolean(data.isFeatured || data.featured),
      isServiceCategory: Boolean(data.isServiceCategory),
      isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      aliases: Array.isArray(data.aliases) ? data.aliases : []
    });

    const plain = newCategory.toObject();
    return {
      ...plain,
      id: plain.code || plain.slug,
      count: 0,
      featured: plain.isFeatured
    };
  }

  /**
   * Admin: Update category
   */
  async updateCategory(identifier, data) {
    const category = await Category.findOne({
      $or: [
        ...(mongoose.isValidObjectId(identifier) ? [{ _id: identifier }] : []),
        { slug: identifier.toLowerCase() },
        { code: identifier.toLowerCase() }
      ]
    });

    if (!category) {
      throw new AppError('القسم المراد تعديله غير موجود / Category not found', 404);
    }

    // Check slug/code collisions if changed
    if (data.slug && data.slug !== category.slug) {
      const cleanSlug = this.generateSlug(data.slug);
      const collision = await Category.findOne({ slug: cleanSlug, _id: { $ne: category._id } });
      if (collision) {
        throw new AppError('هذا الـ slug مستخدم بالفعل / Slug already in use', 409);
      }
      category.slug = cleanSlug;
    }

    if (data.code && data.code !== category.code) {
      const cleanCode = this.generateCode(data.code);
      const collision = await Category.findOne({ code: cleanCode, _id: { $ne: category._id } });
      if (collision) {
        throw new AppError('كود القسم مستخدم بالفعل / Category code already in use', 409);
      }
      category.code = cleanCode;
    }

    if (data.name) category.name = data.name.trim();
    if (data.nameEn) category.nameEn = data.nameEn.trim();
    if (data.shortName !== undefined) category.shortName = data.shortName.trim();
    if (data.description !== undefined) category.description = data.description.trim();
    if (data.image !== undefined) category.image = data.image.trim();
    if (data.icon !== undefined) category.icon = data.icon.trim();
    if (Array.isArray(data.subcategories)) category.subcategories = data.subcategories;
    if (data.group !== undefined) category.group = data.group;
    if (data.order !== undefined) category.order = Number(data.order);
    if (data.isFeatured !== undefined || data.featured !== undefined) {
      category.isFeatured = Boolean(data.isFeatured ?? data.featured);
    }
    if (data.isActive !== undefined) category.isActive = Boolean(data.isActive);
    if (data.isServiceCategory !== undefined) category.isServiceCategory = Boolean(data.isServiceCategory);
    if (Array.isArray(data.aliases)) category.aliases = data.aliases;

    await category.save();

    const count = await Product.countDocuments({ category: category._id, status: 'active' });
    const plain = category.toObject();

    return {
      ...plain,
      id: plain.code || plain.slug,
      count,
      featured: plain.isFeatured
    };
  }

  /**
   * Admin: Safe Delete Category
   * Rejects deletion if any products reference this category
   */
  async deleteCategory(identifier) {
    const category = await Category.findOne({
      $or: [
        ...(mongoose.isValidObjectId(identifier) ? [{ _id: identifier }] : []),
        { slug: identifier.toLowerCase() },
        { code: identifier.toLowerCase() }
      ]
    });

    if (!category) {
      throw new AppError('القسم غير موجود / Category not found', 404);
    }

    // Safe deletion rule: check referencing products
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      throw new AppError(
        `لا يمكن حذف هذا القسم لوجود ${productCount} منتج مرتبط به حالياً. يرجى نقل أو حذف المنتجات أولاً / Cannot delete category: ${productCount} products are currently assigned to it.`,
        400
      );
    }

    await Category.deleteOne({ _id: category._id });

    return {
      success: true,
      deletedId: category._id,
      deletedName: category.name
    };
  }
}

export const categoryService = new CategoryService();
export default categoryService;
