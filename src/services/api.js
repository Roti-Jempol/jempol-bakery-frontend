import axios from 'axios';

// Token autentikasi sementara disimpan di memori dan disinkronkan oleh AuthProvider ke sessionStorage
let memoryAuthToken = null;
let unauthorizedHandler = null;

export function setAuthToken(token) {
  memoryAuthToken = token || null;
}

export function getAuthToken() {
  return memoryAuthToken;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

/**
 * Normalisasi base URL agar mendukung baik http://localhost:5000 maupun http://localhost:5000/api/v1.
 */
function normalizeBaseUrl(rawUrl) {
  const fallback = 'http://localhost:5000';
  const cleaned = String(rawUrl || fallback).trim().replace(/\/+$/, '');
  return cleaned.replace(/\/api\/v1$/i, '') || fallback;
}

export const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
export const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

export function shouldUseMockFallback(error) {
  return USE_MOCK_FALLBACK && !error?.response;
}

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (memoryAuthToken) {
    config.headers.Authorization = `Bearer ${memoryAuthToken}`;
  }

  // Biarkan browser/Axios menentukan boundary otomatis untuk payload FormData (multipart/form-data)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || '');
    if (status === 401 && memoryAuthToken && !requestUrl.includes('/auth/login')) {
      memoryAuthToken = null;
      unauthorizedHandler?.();
    }

    const responseData = error?.response?.data;
    const validationErrors = Array.isArray(responseData?.errors)
      ? responseData.errors.filter(Boolean)
      : [];
    const message =
      (validationErrors.length > 0 ? validationErrors.join(' ') : '') ||
      responseData?.message ||
      'Terjadi kendala saat menghubungi server. Silakan coba lagi.';
    return Promise.reject({
      ...error,
      friendlyMessage: message,
      validationErrors,
    });
  }
);

/**
 * Memeriksa kesehatan server backend melalui GET /api/v1/health.
 */
export async function checkHealth() {
  const response = await api.get('/api/v1/health');
  return response.data;
}

export default api;
