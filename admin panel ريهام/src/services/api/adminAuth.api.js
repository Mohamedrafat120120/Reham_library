import { adminApiClient } from './apiClient';

export const adminAuthApi = {
  login: (payload) => adminApiClient.post('/auth/admin/login', payload, { skipAuth: true }),
  register: (payload) => adminApiClient.post('/auth/admin/register', payload, { skipAuth: true }),
  verifyInvite: (code) => adminApiClient.post('/auth/admin/verify-invite', { code }, { skipAuth: true }),
  forgotPassword: (email) => adminApiClient.post('/auth/admin/forgot-password', { email }, { skipAuth: true }),
  resetPassword: (payload) => adminApiClient.post('/auth/admin/reset-password', payload, { skipAuth: true }),
  getMe: () => adminApiClient.get('/auth/admin/me'),
  logout: () => adminApiClient.post('/auth/admin/logout', {})
};
