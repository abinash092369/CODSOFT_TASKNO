const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data;
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getProfile: (token) => request('/auth/me', { token }),
  updateProfile: (payload, token) => request('/auth/me', { method: 'PUT', body: payload, token }),

  getProducts: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getCategories: () => request('/products/categories'),
  getFeatured: () => request('/products/featured'),
  getProduct: (slug) => request(`/products/${slug}`),

  createPaymentIntent: (payload, token) =>
    request('/payments/create-payment-intent', { method: 'POST', body: payload, token }),

  createOrder: (payload, token) => request('/orders', { method: 'POST', body: payload, token }),
  getMyOrders: (token) => request('/orders/my-orders', { token }),
  getOrder: (id, token) => request(`/orders/${id}`, { token }),

  // Admin
  getAllOrders: (token) => request('/orders', { token }),
  updateOrderStatus: (id, orderStatus, token) =>
    request(`/orders/${id}/status`, { method: 'PUT', body: { orderStatus }, token }),
  createProduct: (payload, token) => request('/products', { method: 'POST', body: payload, token }),
  updateProduct: (id, payload, token) =>
    request(`/products/${id}`, { method: 'PUT', body: payload, token }),
  deleteProduct: (id, token) => request(`/products/${id}`, { method: 'DELETE', token })
};
