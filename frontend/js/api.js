/**
 * api.js — Central API communication layer
 * All fetch calls to the backend go through this module.
 * Automatically attaches JWT token from localStorage.
 */

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Core request function
 * @param {string} endpoint - e.g. '/auth/login'
 * @param {object} options - fetch options (method, body, etc.)
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API Error');
  }

  return data;
}

// --- Auth ---
const authAPI = {
  register: (body) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => apiRequest('/auth/me'),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};

// --- Products ---
const productsAPI = {
  getAll: (params = '') => apiRequest(`/products${params}`),
  getById: (id) => apiRequest(`/products/${id}`),
  create: (body) => apiRequest('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiRequest(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
};

// --- Subscriptions ---
const subscriptionsAPI = {
  getAll: (params = '') => apiRequest(`/subscriptions${params}`),
  getById: (id) => apiRequest(`/subscriptions/${id}`),
  create: (body) => apiRequest('/subscriptions', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => apiRequest(`/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiRequest(`/subscriptions/${id}`, { method: 'DELETE' }),
};

// --- Orders ---
const ordersAPI = {
  create: (body) => apiRequest('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => apiRequest('/orders/my'),
  getById: (id) => apiRequest(`/orders/${id}`),
};

// --- Affiliate ---
const affiliateAPI = {
  generateLink: (body) => apiRequest('/affiliate/generate', { method: 'POST', body: JSON.stringify(body) }),
  getMyLinks: () => apiRequest('/affiliate/my-links'),
};

// --- Commissions ---
const commissionsAPI = {
  getMyCommissions: () => apiRequest('/commissions'),
  getTotalEarnings: () => apiRequest('/commissions/total'),
};

// --- Payment ---
const paymentAPI = {
  createCheckout: (body) => apiRequest('/payment/checkout', { method: 'POST', body: JSON.stringify(body) }),
};

// --- Admin ---
const adminAPI = {
  getStats: () => apiRequest('/admin/stats'),
  getAllUsers: () => apiRequest('/admin/users'),
  getAllOrders: () => apiRequest('/admin/orders'),
  updateCommission: (id, body) => apiRequest(`/admin/commissions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
};
