import { adminApiClient } from './apiClient';

export const adminOrdersApi = {
  list: (params) => adminApiClient.get('/admin/orders', { params }),
  getById: (id) => adminApiClient.get(`/admin/orders/${id}`),
  updateStatus: (id, status, note = '') =>
    adminApiClient.patch(`/admin/orders/${id}/status`, { status, note }),
  updatePaymentStatus: (id, status, { referenceNumber, note } = {}) =>
    adminApiClient.patch(`/admin/orders/${id}/payment-status`, { status, referenceNumber, note })
};
