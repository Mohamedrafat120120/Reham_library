import { adminApiClient } from './apiClient';

export const adminCategoriesApi = {
  list: (params) => adminApiClient.get('/admin/categories', { params }),
  getById: (id) => adminApiClient.get(`/admin/categories/${id}`),
  create: (payload) => adminApiClient.post('/admin/categories', payload),
  update: (id, payload) => adminApiClient.patch(`/admin/categories/${id}`, payload),
  remove: (id) => adminApiClient.delete(`/admin/categories/${id}`)
};
