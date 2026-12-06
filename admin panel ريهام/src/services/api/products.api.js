import { adminApiClient } from './apiClient';

export const adminProductsApi = {
  list: (params) => adminApiClient.get('/admin/products', { params }),
  getById: (id) => adminApiClient.get(`/admin/products/${id}`),
  create: (payload) => adminApiClient.post('/admin/products', payload),
  update: (id, payload) => adminApiClient.patch(`/admin/products/${id}`, payload),
  remove: (id) => adminApiClient.delete(`/admin/products/${id}`)
};
