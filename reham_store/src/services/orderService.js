import { ordersApi } from './api/orders.api';

/**
 * Order Service Layer (Connected to /api/v1/orders)
 */
export const orderService = {
  async createOrder(orderData) {
    const res = await ordersApi.checkout(orderData);
    return res.data?.order;
  },

  async getOrderById(orderId) {
    const res = await ordersApi.getOrderById(orderId);
    return res.data?.order || null;
  },

  async getOrderHistory(params = {}) {
    const res = await ordersApi.getMyOrders(params);
    return res.orders || res.data?.orders || [];
  },

  async cancelOrder(orderId, reason = '') {
    const res = await ordersApi.cancelOrder(orderId, reason);
    return res.data?.order;
  }
};
