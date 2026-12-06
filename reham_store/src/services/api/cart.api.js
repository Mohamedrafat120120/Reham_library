import { apiClient } from './apiClient';

export const cartApi = {
  getCart: () => apiClient.get('/cart'),
  addItem: (productId, quantity = 1) => apiClient.post('/cart/items', { productId, quantity }),
  updateQuantity: (productId, quantity) => apiClient.patch(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId) => apiClient.delete(`/cart/items/${productId}`),
  clearCart: () => apiClient.delete('/cart'),
  applyCoupon: (code) => apiClient.post('/cart/coupon', { code }),
  removeCoupon: () => apiClient.delete('/cart/coupon')
};
