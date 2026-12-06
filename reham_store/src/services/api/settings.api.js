import { apiClient } from './apiClient';

export const settingsApi = {
  getPublicSettings: () => apiClient.get('/store/settings', { skipAuth: true })
};
