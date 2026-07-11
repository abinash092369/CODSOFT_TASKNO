import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Auto-attach Auth Token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('basecamp_token');
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Format error responses and implement transient retry logic
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Retry once for transient 502/503/504 errors if we haven't already retried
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

    // Standardize error message formats
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    const formattedError = new Error(message);
    formattedError.status = error.response?.status;
    formattedError.data = error.response?.data;

    return Promise.reject(formattedError);
  }
);

export default axiosInstance;
