import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

// Categories
export const categoriesApi = {
  list: async () => (await api.get('/categories')).data,
  create: async (payload) => (await api.post('/categories', payload)).data,
  update: async ({ id, ...payload }) => (await api.put(`/categories/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/categories/${id}`)).data,
};

// Items
export const itemsApi = {
  list: async () => (await api.get('/items')).data,
  create: async (payload) => (await api.post('/items', payload)).data,
  update: async ({ id, ...payload }) => (await api.put(`/items/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/items/${id}`)).data,
};

// Vendors
export const vendorsApi = {
  list: async () => (await api.get('/vendors')).data,
  create: async (payload) => (await api.post('/vendors', payload)).data,
  update: async ({ id, ...payload }) => (await api.put(`/vendors/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/vendors/${id}`)).data,
};

// Customers
export const customersApi = {
  list: async () => (await api.get('/customers')).data,
  create: async (payload) => (await api.post('/customers', payload)).data,
  update: async ({ id, ...payload }) => (await api.put(`/customers/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/customers/${id}`)).data,
};

// GRN
export const grnsApi = {
  list: async () => (await api.get('/grns')).data,
  getOne: async (id) => (await api.get(`/grns/${id}`)).data,
  nextNumber: async () => (await api.get('/grns/next-number')).data,
  create: async (payload) => (await api.post('/grns', payload)).data,
  remove: async (id) => (await api.delete(`/grns/${id}`)).data,
};

// Sales & Item Sales
export const salesApi = {
  list: async () => (await api.get('/sales')).data,
  listItemSales: async () => (await api.get('/sales/item-sales')).data,
  getOne: async (id) => (await api.get(`/sales/${id}`)).data,
  nextNumber: async () => (await api.get('/sales/next-number')).data,
  create: async (payload) => (await api.post('/sales', payload)).data,
  updatePaymentStatus: async ({ id, payment_status }) =>
    (await api.patch(`/sales/${id}/payment-status`, { payment_status })).data,
  remove: async (id) => (await api.delete(`/sales/${id}`)).data,
};

// Reports
export const reportsApi = {
  dashboard: async () => (await api.get('/reports/dashboard')).data,
  stock: async (params) => (await api.get('/reports/stock', { params })).data,
  stockLedger: async (itemId) => (await api.get(`/reports/stock/${itemId}/ledger`)).data,
  salesCustomer: async (params) => (await api.get('/reports/sales-customer', { params })).data,
};

// Seed
export const seedApi = {
  loadDemo: async () => (await api.post('/seed/demo')).data,
};
