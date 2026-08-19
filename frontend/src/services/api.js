// src/services/api.js
import axios from 'axios';
import { config } from '../config';

// Use relative URL for development with proxy
let API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : config.api.baseURL);
if (API_URL && API_URL !== '/api' && !API_URL.endsWith('/api')) {
  API_URL = `${API_URL.replace(/\/+$/, '')}/api`;
}
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
  withCredentials: true,
});

// Request interceptor - Add token to requests
api.interceptors.request.use(
  (config) => {
    const tokenKey = import.meta.env.VITE_AUTH_TOKEN_KEY || 'auth_token';
    const token = localStorage.getItem(tokenKey);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (import.meta.env.VITE_DEBUG === 'true') {
      console.log(`📡 ${config.method?.toUpperCase()} ${config.url}`, config.data || '');
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
//
// IMPORTANT: this file used to force a full browser navigation
// (window.location.href = '/login') on a 401. That's what caused the
// "welcome screen, then bounced back to login" bug: a hard reload
// hijacks the SPA regardless of what React's own auth state was doing,
// and it raced with the post-login sessionStorage flags in an
// unpredictable way.
//
// Now this file only clears invalid credentials from storage and
// dispatches a plain DOM event. AuthContext (useAuth.js) listens for
// that event and updates its own `user` state, and ProtectedRoute
// reacts to `user` becoming null the normal React Router way — a
// client-side <Navigate>, not a page reload.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const tokenKey = import.meta.env.VITE_AUTH_TOKEN_KEY || 'auth_token';
    const refreshTokenKey = import.meta.env.VITE_REFRESH_TOKEN_KEY || 'refresh_token';

    // Extra safety net: never treat a fresh-login welcome-flow window
    // as a real logout, even if something else in the app changes.
    const justLoggedIn = sessionStorage.getItem('justLoggedIn') === 'true';
    const welcomeShown = sessionStorage.getItem('welcomeShown') === 'true';

    if (justLoggedIn && !welcomeShown) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem(refreshTokenKey);
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          const { token } = response.data;
          localStorage.setItem(tokenKey, token);
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem(tokenKey);
          localStorage.removeItem(refreshTokenKey);
          localStorage.removeItem('user');
          window.dispatchEvent(new Event('auth:logout'));
        }
      } else {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('auth:logout'));
      }
    }

    if (error.response?.status === 404 && originalRequest.url?.includes('/auth/me')) {
      console.log('⚠️ /auth/me endpoint not found - using stored user data');
      return Promise.reject(error);
    }

    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.error('📡 Network error - check if backend is running');
    }

    if (import.meta.env.VITE_DEBUG === 'true') {
      console.error('❌ API Error:', error.response?.data || error.message);
    }

    return Promise.reject(error);
  }
);

export default api;