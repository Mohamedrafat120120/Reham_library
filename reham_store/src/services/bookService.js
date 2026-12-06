import { productsApi } from './api/products.api';

/**
 * Books & Products Service Layer (Connected to /api/v1/products)
 */
export const bookService = {
  async getBooks({
    search = '',
    category = 'all',
    subcategory = '',
    sort = 'newest',
    minPrice,
    maxPrice,
    inStockOnly = false,
    featured,
    page = 1,
    limit = 12
  } = {}) {
    const params = {
      search: search?.trim() || undefined,
      category: category && category !== 'all' ? category : undefined,
      subcategory: subcategory || undefined,
      sort,
      minPrice: minPrice !== undefined && minPrice > 0 ? minPrice : undefined,
      maxPrice: maxPrice !== undefined && maxPrice !== Infinity && maxPrice < 999999 ? maxPrice : undefined,
      inStockOnly: inStockOnly ? true : undefined,
      featured: featured !== undefined ? featured : undefined,
      page,
      limit
    };

    const res = await productsApi.list(params);
    const items = res.data?.products || res.products || res.data?.books || [];
    const pagination = res.pagination || {};

    return {
      books: items,
      total: pagination.total ?? items.length,
      page: pagination.page ?? page,
      totalPages: pagination.totalPages ?? 1,
      hasMore: Boolean(pagination.hasMore)
    };
  },

  async getBookById(id) {
    const res = await productsApi.getById(id);
    const product = res.data?.product || res.data?.book;
    if (!product) throw new Error('المنتج غير متوفر أو تم حذفه');
    return product;
  },

  async getFeaturedBooks(limit = 8) {
    const res = await productsApi.getFeatured(limit);
    return res.data?.products || res.products || [];
  },

  async getBestSellers(limit = 8) {
    const res = await productsApi.list({ sort: 'bestseller', limit, page: 1 });
    return res.data?.products || res.products || [];
  },

  async getNewArrivals(limit = 8) {
    const res = await productsApi.list({ sort: 'newest', limit, page: 1 });
    return res.data?.products || res.products || [];
  },

  async getSpecialOffers(limit = 8) {
    const res = await productsApi.list({ sort: 'featured', limit: Math.max(limit, 12), page: 1 });
    const list = res.data?.products || res.products || [];
    const discounted = list.filter((p) => p.isSpecialOffer || (p.oldPrice && p.oldPrice > p.price));
    return (discounted.length > 0 ? discounted : list).slice(0, limit);
  },

  async getRelatedBooks(currentBookId, categoryId, limit = 4) {
    try {
      const res = await productsApi.list({
        category: categoryId || undefined,
        limit: limit + 2,
        page: 1
      });
      const list = res.data?.products || res.products || [];
      return list.filter((b) => String(b.id) !== String(currentBookId)).slice(0, limit);
    } catch {
      return [];
    }
  },

  async getSearchSuggestions(query, limit = 6) {
    if (!query || !query.trim()) return [];
    const res = await productsApi.list({ search: query.trim(), limit, page: 1 });
    return res.data?.products || res.products || [];
  }
};
