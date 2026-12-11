import axios from 'axios';

// Base URL of the Church CMS API. Falls back to the production host so the
// built app works even without an env file. Local testing: set
// VITE_API_BASE_URL=http://localhost:7001 in a .env file.
//
// NOTE: the live API serves the Church controller under /Church, NOT under
// /api/Church as the API guide says — /api/Church 404s on every endpoint
// (verified against the live API 2026-12-11). GenerateToken lives at the API
// root (/User/GenerateToken) and is called separately in services.js.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://api.lourdemathathalayanad.in';

export const TOKEN_KEY = 'lm-admin-token';

export const api = axios.create({
  baseURL: `${API_BASE_URL}/Church`,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the stored JWT as the raw Authorization header (no "Bearer" prefix
// unless the backend requires it) and let multipart uploads set their own
// Content-Type so the browser adds the boundary.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = token;
  }
  if (config.data instanceof FormData) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type');
    } else {
      delete config.headers['Content-Type'];
    }
  }
  return config;
});

// A 401 means the token is missing/expired: drop it and go back to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);
