import { adminApiClient } from './apiClient';

export const adminCustomersApi = {
  list: (params) => adminApiClient.get('/admin/customers', { params })
};
