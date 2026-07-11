import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface CustomError extends Error {
  status?: number;
  data?: any;
}

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  withCredentials: true, // Send HTTP-only refresh cookies automatically
  headers: {
    'Content-Type': 'application/json'
  }
});

// Queue for failed requests while refreshing tokens
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: any) => void;
  reject: (reason: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('basecamp_token');
    if (token && config.headers) {
      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // 1. Handle transient 5xx retries
    if (
      error.response &&
      [502, 503, 504].includes(error.response.status) &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        console.warn('Transient server error encountered. Retrying request...');
        return await axiosInstance(originalRequest);
      } catch (retryError) {
        return Promise.reject(retryError);
      }
    }

    // 2. Handle 401 Authorization Token Refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        // Wait in queue for the ongoing refresh operation to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      isRefreshing = true;

      try {
        // Call refresh endpoint to rotate refresh token cookie and fetch new access token
        const refreshResponse = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const { accessToken } = refreshResponse.data;

        localStorage.setItem('basecamp_token', accessToken);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        processQueue(null, accessToken);
        isRefreshing = false;

        return await axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;

        // Refresh token failed -> clear stale token, log out, redirect to login
        localStorage.removeItem('basecamp_token');
        if (window.location.pathname !== '/login') {
          window.location.href = `/login?expired=true&redirect=${encodeURIComponent(
            window.location.pathname + window.location.search
          )}`;
        }
        return Promise.reject(refreshError);
      }
    }

    // Format error message to be readable by components
    const message =
      (error.response?.data as any)?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    const formattedError: CustomError = new Error(message);
    formattedError.status = error.response?.status;
    formattedError.data = error.response?.data;

    return Promise.reject(formattedError);
  }
);

export default axiosInstance;
