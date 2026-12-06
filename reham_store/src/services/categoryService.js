import { categoriesApi } from './api/categories.api';

/**
 * Category Service Layer (Connected to /api/v1/categories)
 */
export const categoryService = {
  async getCategories() {
    const res = await categoriesApi.list();
    return res.data?.categories || res.categories || [];
  },

  async getCategoryById(idOrSlug) {
    const res = await categoriesApi.getBySlug(idOrSlug);
    const cat = res.data?.category;
    if (!cat) throw new Error('القسم غير موجود');
    return cat;
  },

  async getFeaturedCategories() {
    const all = await this.getCategories();
    const featured = all.filter((c) => c.isFeatured || c.featured);
    return featured.length > 0 ? featured : all;
  }
};
