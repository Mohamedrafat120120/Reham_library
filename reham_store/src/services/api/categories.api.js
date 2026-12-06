import { apiClient } from './apiClient';

export const categoriesApi = {
  list: () => apiClient.get('/categories', { skipAuth: true }),
  getBySlug: (slug) => apiClient.get(`/categories/${slug}`, { skipAuth: true })
};
