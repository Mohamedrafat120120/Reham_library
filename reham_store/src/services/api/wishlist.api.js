import { apiClient } from './apiClient';

export const wishlistApi = {
  getWishlist: () => apiClient.get('/wishlist'),
  addItem: (productId) => apiClient.post('/wishlist/items', { productId }),
  removeItem: (productId) => apiClient.delete(`/wishlist/items/${productId}`),
  clearWishlist: () => apiClient.delete('/wishlist'),
  moveToCart: (productId, quantity = 1) =>
    apiClient.post(`/wishlist/items/${productId}/move-to-cart`, { quantity })
};
