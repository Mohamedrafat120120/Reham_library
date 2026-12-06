import { apiClient } from './apiClient';

export const productsApi = {
  list: (params) => apiClient.get('/products', { params, skipAuth: true }),
  getFeatured: (limit = 8) => apiClient.get('/products/featured', { params: { limit }, skipAuth: true }),
  getByCategory: (slug, params) => apiClient.get(`/products/category/${slug}`, { params, skipAuth: true }),
  getById: (id) => apiClient.get(`/products/${id}`, { skipAuth: true })
};
