import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

const refreshAccessToken = () => {
  if (!refreshPromise) {
    const oldToken = sessionStorage.getItem('access_token');
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh`, null, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${oldToken}`,
        },
      })
      .then((res) => {
        const newToken = res.data.access_token;
        sessionStorage.setItem('access_token', newToken);
        return newToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isLogin = original?.url === '/auth/login';
    const hasToken = Boolean(sessionStorage.getItem('access_token'));

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isLogin &&
      hasToken
    ) {
      original._retry = true;
      try {
        await refreshAccessToken();
        return api(original);
      } catch {
        sessionStorage.removeItem('access_token');
        window.dispatchEvent(new Event('auth:expired'));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
