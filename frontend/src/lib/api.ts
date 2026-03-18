import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: any) => api.post('/api/auth/register', data),
  login: (data: any) => api.post('/api/auth/login', data),
  logout: () => api.post('/api/auth/logout'),
  getProfile: () => api.get('/api/users/profile'),
  updateProfile: (data: any) => api.put('/api/users/profile', data),
};

// Products API
export const productsApi = {
  getAll: (params?: any) => api.get('/api/products', { params }),
  getById: (id: string) => api.get(`/api/products/${id}`),
  getFeatured: () => api.get('/api/products/featured'),
  search: (query: string, params?: any) => api.get('/api/search', { params: { q: query, ...params } }),
  autocomplete: (query: string) => api.get('/api/search/autocomplete', { params: { q: query } }),
};

// Categories API
export const categoriesApi = {
  getAll: () => api.get('/api/categories'),
  getTree: () => api.get('/api/categories/tree'),
};

// Cart API
export const cartApi = {
  get: () => api.get('/api/cart'),
  addItem: (data: any) => api.post('/api/cart/items', data),
  updateItem: (itemId: string, data: any) => api.put(`/api/cart/items/${itemId}`, data),
  removeItem: (itemId: string) => api.delete(`/api/cart/items/${itemId}`),
  clear: () => api.delete('/api/cart'),
  validate: () => api.post('/api/cart/validate'),
  applyCoupon: (code: string) => api.post('/api/cart/coupon', { code }),
};

// Orders API
export const ordersApi = {
  create: (data: any) => api.post('/api/orders', data),
  getAll: () => api.get('/api/orders'),
  getById: (id: string) => api.get(`/api/orders/${id}`),
  track: (id: string) => api.get(`/api/orders/${id}/track`),
  cancel: (id: string) => api.post(`/api/orders/${id}/cancel`),
};

// Payments API
export const paymentsApi = {
  initiate: (data: any) => api.post('/api/payments/initiate', data),
  getStatus: (id: string) => api.get(`/api/payments/${id}/status`),
};

// Addresses API
export const addressesApi = {
  getAll: () => api.get('/api/users/addresses'),
  create: (data: any) => api.post('/api/users/addresses', data),
  update: (id: string, data: any) => api.put(`/api/users/addresses/${id}`, data),
  delete: (id: string) => api.delete(`/api/users/addresses/${id}`),
  setDefault: (id: string) => api.patch(`/api/users/addresses/${id}/default`),
};
