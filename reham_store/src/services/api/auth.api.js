import { apiClient } from './apiClient';

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload, { skipAuth: true }),
  register: (payload) => apiClient.post('/auth/register', payload, { skipAuth: true }),
  logout: () => apiClient.post('/auth/logout', {}),
  getMe: () => apiClient.get('/auth/me'),
  updateProfile: (payload) => apiClient.patch('/auth/profile', payload),
  changePassword: (payload) => apiClient.patch('/auth/change-password', payload),
  forgotPassword: (payload) => apiClient.post('/auth/forgot-password', payload, { skipAuth: true }),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload, { skipAuth: true })
};
