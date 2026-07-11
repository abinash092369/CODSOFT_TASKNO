import axiosInstance from './axiosInstance';

const getHeaders = (token) => {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const api = {
  register: (payload) =>
    axiosInstance.post('/auth/register', payload).then((res) => res.data),
  login: (payload) =>
    axiosInstance.post('/auth/login', payload).then((res) => res.data),
  getProfile: (token) =>
    axiosInstance.get('/auth/me', getHeaders(token)).then((res) => res.data),
  updateProfile: (payload, token) =>
    axiosInstance.put('/auth/me', payload, getHeaders(token)).then((res) => res.data),

  getProducts: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return axiosInstance.get(`/products${query ? `?${query}` : ''}`).then((res) => res.data);
  },
  getCategories: () =>
    axiosInstance.get('/products/categories').then((res) => res.data),
  getFeatured: () =>
    axiosInstance.get('/products/featured').then((res) => res.data),
  getProduct: (slug) =>
    axiosInstance.get(`/products/${slug}`).then((res) => res.data),

  createPaymentIntent: (payload, token) =>
    axiosInstance
      .post('/payments/create-payment-intent', payload, getHeaders(token))
      .then((res) => res.data),

  createOrder: (payload, token) =>
    axiosInstance.post('/orders', payload, getHeaders(token)).then((res) => res.data),
  getMyOrders: (token) =>
    axiosInstance.get('/orders/my-orders', getHeaders(token)).then((res) => res.data),
  getOrder: (id, token) =>
    axiosInstance.get(`/orders/${id}`, getHeaders(token)).then((res) => res.data),

  // Admin
  getAllOrders: (token) =>
    axiosInstance.get('/orders', getHeaders(token)).then((res) => res.data),
  updateOrderStatus: (id, orderStatus, token) =>
    axiosInstance
      .put(`/orders/${id}/status`, { orderStatus }, getHeaders(token))
      .then((res) => res.data),
  createProduct: (payload, token) =>
    axiosInstance.post('/products', payload, getHeaders(token)).then((res) => res.data),
  updateProduct: (id, payload, token) =>
    axiosInstance.put(`/products/${id}`, payload, getHeaders(token)).then((res) => res.data),
  deleteProduct: (id, token) =>
    axiosInstance.delete(`/products/${id}`, getHeaders(token)).then((res) => res.data)
};
