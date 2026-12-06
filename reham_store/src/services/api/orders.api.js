import { apiClient } from './apiClient';

export const ordersApi = {
  checkout: (payload) => apiClient.post('/orders/checkout', payload),
  getMyOrders: (params) => apiClient.get('/orders/my-orders', { params }),
  getOrderById: (id) => apiClient.get(`/orders/${id}`),
  cancelOrder: (id, reason = '') => apiClient.patch(`/orders/${id}/cancel`, { reason })
};
