import { adminApiClient } from './apiClient';

export const adminSettingsApi = {
  get: () => adminApiClient.get('/admin/settings'),
  update: (payload) => adminApiClient.patch('/admin/settings', payload)
};
