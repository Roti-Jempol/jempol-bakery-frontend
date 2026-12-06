import axios from 'axios';

// Token autentikasi sementara disimpan di memori (bukan localStorage)
let memoryAuthToken = null;

export function setAuthToken(token) {
  memoryAuthToken = token || null;
}

export function getAuthToken() {
  return memoryAuthToken;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (memoryAuthToken) {
    config.headers.Authorization = `Bearer ${memoryAuthToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      'Terjadi kendala saat menghubungi server. Silakan coba lagi.';
    return Promise.reject({
      ...error,
      friendlyMessage: message,
    });
  }
);

export default api;
