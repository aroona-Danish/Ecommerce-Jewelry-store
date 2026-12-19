const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

let authToken = '';

export function setAuthToken(token) {
  authToken = token || '';
}

export function getAuthToken() {
  return authToken;
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const activeToken = token ?? authToken;
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  health: () => request('/health'),

  // Auth & Profile
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  verifyEmail: (payload) => request('/auth/verify-email', { method: 'POST', body: payload }),
  resendVerification: () => request('/auth/resend-verification', { method: 'POST' }),
  getMe: (token) => request('/auth/me', { token }),
  updateMe: (payload) => request('/auth/me', { method: 'PUT', body: payload }),
  toggleWishlist: (sku) => request(`/auth/wishlist/${encodeURIComponent(sku)}`, { method: 'POST' }),

  // Catalog
  getProducts: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') search.set(k, String(v));
    });
    const qs = search.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (id) => request(`/products/${encodeURIComponent(id)}`),
  createProduct: (payload) => request('/products', { method: 'POST', body: payload }),
  updateProduct: (id, payload) => request(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  toggleProduct: (id) => request(`/products/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  deleteProduct: (id) => request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => request('/categories'),
  createCategory: (payload) => request('/categories', { method: 'POST', body: payload }),
  addSubcategory: (categoryName, name) =>
    request(`/categories/${encodeURIComponent(categoryName)}/subcategories`, {
      method: 'POST',
      body: { name }
    }),
  deleteCategory: (categoryName) =>
    request(`/categories/${encodeURIComponent(categoryName)}`, { method: 'DELETE' }),

  // Orders
  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),
  getMyOrders: () => request('/orders/my'),
  resendOrderConfirmation: (orderNumber) =>
    request(`/orders/${encodeURIComponent(orderNumber)}/resend-confirmation`, { method: 'POST' }),
  getAllOrders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/orders${qs ? `?${qs}` : ''}`);
  },
  updateOrderStatus: (orderNumber, payload) =>
    request(`/orders/${encodeURIComponent(orderNumber)}/status`, {
      method: 'PATCH',
      body: payload
    }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminCustomers: () => request('/admin/customers'),
  getAdminEmails: () => request('/admin/emails')
};
