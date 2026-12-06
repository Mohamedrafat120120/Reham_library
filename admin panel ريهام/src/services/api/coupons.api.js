import { adminApiClient } from './apiClient';

export const adminCouponsApi = {
  list: (params) => adminApiClient.get('/admin/coupons', { params }),
  getById: (id) => adminApiClient.get(`/admin/coupons/${id}`),
  create: (payload) => adminApiClient.post('/admin/coupons', payload),
  update: (id, payload) => adminApiClient.patch(`/admin/coupons/${id}`, payload),
  remove: (id) => adminApiClient.delete(`/admin/coupons/${id}`)
};
