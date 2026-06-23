import axios from 'axios';
import { API_BASE_URL } from '../config/env';
import { STORAGE_KEYS } from '../config/constants';
import { useAuthStore } from '../store/authStore';

/**
 * Shared Axios instance. baseURL always comes from VITE_API_BASE_URL.
 */
export const http = axios.create({
  baseURL: API_BASE_URL || '/api',
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Let the browser set multipart boundary when uploading files.
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/')) {
      useAuthStore.getState().logout();
    }
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.response?.status === 500
        ? 'Server error — ensure the API is running (npm run dev:full or npm run demo on EC2)'
        : null) ||
      (error.code === 'ERR_NETWORK' || !error.response
        ? 'Cannot reach API server. Run npm run dev:full locally, or npm run demo on EC2.'
        : null) ||
      error.message ||
      'Request failed';
    const enriched = new Error(message);
    enriched.status = error.response?.status;
    enriched.data = error.response?.data;
    enriched.isAxiosError = true;
    return Promise.reject(enriched);
  }
);
