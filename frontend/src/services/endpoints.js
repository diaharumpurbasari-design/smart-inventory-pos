import api from './api';

const toFormData = (data) => {
  const fd = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      fd.append(key, value);
    }
  });
  return fd;
};

// Auth & Profile
export const loginAPI = (credentials) => api.post('/auth/login', credentials);
export const getMeAPI = () => api.get('/auth/me');
export const logoutAPI = () => api.post('/auth/logout');
export const updateProfileAPI = (data) => api.put('/profile', data);
export const updatePasswordAPI = (data) => api.put('/profile/password', data);

// Dashboard
export const getDashboardAPI = () => api.get('/dashboard');

// Categories
export const getCategoriesAPI = (params = {}) => api.get('/categories', { params });
export const createCategoryAPI = (data) => api.post('/categories', data);
export const updateCategoryAPI = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategoryAPI = (id) => api.delete(`/categories/${id}`);

// Suppliers
export const getSuppliersAPI = (params = {}) => api.get('/suppliers', { params });
export const createSupplierAPI = (data) => api.post('/suppliers', data);
export const updateSupplierAPI = (id, data) => api.put(`/suppliers/${id}`, data);
export const deleteSupplierAPI = (id) => api.delete(`/suppliers/${id}`);

// Items
export const getItemsAPI = (params = {}) => api.get('/items', { params });
export const getItemDetailAPI = (id) => api.get(`/items/${id}`);
export const createItemAPI = (data) => api.post('/items', toFormData(data));
export const updateItemAPI = (id, data) => {
  const fd = toFormData(data);
  fd.append('_method', 'PUT');
  return api.post(`/items/${id}`, fd);
};
export const deleteItemAPI = (id) => api.delete(`/items/${id}`);
export const exportItemsCsvAPI = () => api.get('/items/export/csv', { responseType: 'blob' });
export const importItemsCsvAPI = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post('/items/import/csv', fd);
};

// Mutations
export const getMutationsAPI = (params = {}) => api.get('/mutations', { params });
export const createMutationAPI = (data) => api.post('/mutations', data);

// POS Transactions & Reports
export const createTransactionAPI = (data) => api.post('/transactions', data);
export const getTransactionDetailAPI = (id) => api.get(`/transactions/${id}`);
export const getReportsAPI = (params = {}) => api.get('/reports', { params });
export const exportReportsCsvAPI = (params = {}) =>
  api.get('/reports/export/csv', { params, responseType: 'blob' });

// Users
export const getUsersAPI = (params = {}) => api.get('/users', { params });
export const createUserAPI = (data) => api.post('/users', data);
export const updateUserAPI = (id, data) => api.put(`/users/${id}`, data);
export const deleteUserAPI = (id) => api.delete(`/users/${id}`);

// Activity Logs
export const getActivityLogsAPI = (params = {}) => api.get('/activity-logs', { params });

// Settings & Backup
export const getSettingsAPI = () => api.get('/settings');
export const updateSettingsAPI = (data) => api.put('/settings', data);
export const downloadBackupSqlAPI = () => api.get('/backup/download', { responseType: 'blob' });
