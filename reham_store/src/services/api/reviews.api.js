import { apiClient } from './apiClient';

export const reviewsApi = {
  getProductReviews: (productId, params) =>
    apiClient.get(`/products/${productId}/reviews`, { params, skipAuth: true }),
  createReview: (productId, payload) =>
    apiClient.post(`/products/${productId}/reviews`, payload),
  getMyReviews: (params) => apiClient.get('/reviews/my-reviews', { params }),
  updateReview: (reviewId, payload) => apiClient.patch(`/reviews/${reviewId}`, payload),
  deleteReview: (reviewId) => apiClient.delete(`/reviews/${reviewId}`)
};
