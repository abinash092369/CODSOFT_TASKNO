import axiosInstance from './axiosInstance';
import { Product, Order, User } from '@/types';

const getHeaders = (token?: string | null) => {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const api = {
  register: (payload: any): Promise<{ token: string; user: User }> =>
    axiosInstance.post('/auth/register', payload).then((res) => res.data),
  login: (payload: any): Promise<{ token: string; user: User }> =>
    axiosInstance.post('/auth/login', payload).then((res) => res.data),
  getProfile: (token?: string | null): Promise<{ user: User }> =>
    axiosInstance.get('/auth/me', getHeaders(token)).then((res) => res.data),
  updateProfile: (payload: any, token?: string | null): Promise<{ user: User }> =>
    axiosInstance.put('/auth/me', payload, getHeaders(token)).then((res) => res.data),

  getProducts: (params: any = {}): Promise<{ products: Product[]; total: number; page: number; pages: number }> => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null) as any
    ).toString();
    return axiosInstance.get(`/products${query ? `?${query}` : ''}`).then((res) => res.data);
  },
  getCategories: (): Promise<{ categories: string[] }> =>
    axiosInstance.get('/products/categories').then((res) => res.data),
  getFeatured: (): Promise<{ products: Product[] }> =>
    axiosInstance.get('/products/featured').then((res) => res.data),
  getProduct: (slug: string): Promise<{ product: Product }> =>
    axiosInstance.get(`/products/${slug}`).then((res) => res.data),

  createPaymentIntent: (payload: { amount: number; currency?: string }, token?: string | null): Promise<{ clientSecret: string; paymentIntentId: string }> =>
    axiosInstance
      .post('/payments/create-payment-intent', payload, getHeaders(token))
      .then((res) => res.data),

  createOrder: (payload: any, token?: string | null): Promise<{ order: Order }> =>
    axiosInstance.post('/orders', payload, getHeaders(token)).then((res) => res.data),
  getMyOrders: (token?: string | null): Promise<{ orders: Order[] }> =>
    axiosInstance.get('/orders/my-orders', getHeaders(token)).then((res) => res.data),
  getOrder: (id: string, token?: string | null): Promise<{ order: Order }> =>
    axiosInstance.get(`/orders/${id}`, getHeaders(token)).then((res) => res.data),

  // Admin
  getAllOrders: (token?: string | null): Promise<{ orders: Order[] }> =>
    axiosInstance.get('/orders', getHeaders(token)).then((res) => res.data),
  updateOrderStatus: (id: string, orderStatus: string, token?: string | null): Promise<{ order: Order }> =>
    axiosInstance
      .put(`/orders/${id}/status`, { orderStatus }, getHeaders(token))
      .then((res) => res.data),
  createProduct: (payload: any, token?: string | null): Promise<{ product: Product }> =>
    axiosInstance.post('/products', payload, getHeaders(token)).then((res) => res.data),
  updateProduct: (id: string, payload: any, token?: string | null): Promise<{ product: Product }> =>
    axiosInstance.put(`/products/${id}`, payload, getHeaders(token)).then((res) => res.data),
  deleteProduct: (id: string, token?: string | null): Promise<{ message: string }> =>
    axiosInstance.delete(`/products/${id}`, getHeaders(token)).then((res) => res.data)
};
export default api;
