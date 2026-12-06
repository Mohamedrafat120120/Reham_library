import { adminApiClient } from './apiClient';

export const adminReviewsApi = {
  list: (params) => adminApiClient.get('/admin/reviews', { params }),
  getById: (id) => adminApiClient.get(`/admin/reviews/${id}`),
  updateStatus: (id, status) => adminApiClient.patch(`/admin/reviews/${id}/status`, { status }),
  remove: (id) => adminApiClient.delete(`/admin/reviews/${id}`)
};
