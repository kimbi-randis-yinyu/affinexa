/**
 * api.js — Central API communication layer
 * All fetch calls to the backend go through this module.
 * Automatically attaches JWT token from localStorage.
 */

const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const API_BASE_URL = window.AFFILIPRO_API_BASE_URL ||
  (isLocalDevelopment ? 'http://localhost:5000/api' : `${window.location.origin}/api`);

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

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(`Cannot reach the AffiliPro API at ${API_BASE_URL}. Deploy the backend and point the frontend to it.`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('AffiliPro API is not available at this deployment URL.');
  }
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
