// frontend/src/hooks/useAuth.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const TOKEN_KEY = import.meta.env.VITE_AUTH_TOKEN_KEY || 'auth_token';
const REFRESH_TOKEN_KEY = import.meta.env.VITE_REFRESH_TOKEN_KEY || 'refresh_token';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  // ============================================
  // LOAD USER ON MOUNT
  // ============================================
  useEffect(() => {
    const loadUser = async () => {
      // ✅ Check if logging out first
      const isLoggingOut = sessionStorage.getItem('isLoggingOut') === 'true';
      if (isLoggingOut) {
        setLoading(false);
        sessionStorage.removeItem('isLoggingOut');
        return;
      }

      const justLoggedIn = sessionStorage.getItem('justLoggedIn') === 'true';
      const welcomeShown = sessionStorage.getItem('welcomeShown') === 'true';

      // ✅ If just logged in, set user from sessionStorage immediately
      if (justLoggedIn) {
        const storedUser = sessionStorage.getItem('user');
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            setLoading(false);
            return;
          } catch (e) {
            console.error('Error parsing user:', e);
          }
        }
      }

      const storedToken = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);
          
          // ✅ Try to refresh user data in background
          try {
            const response = await api.get('/auth/me');
            if (response.data?.data) {
              const freshUser = response.data.data;
              setUser(freshUser);
              localStorage.setItem('user', JSON.stringify(freshUser));
              sessionStorage.setItem('user', JSON.stringify(freshUser));
            }
          } catch (bgErr) {
            // Silent fail - keep stored user
          }
        } catch (parseErr) {
          console.error('Failed to parse stored user:', parseErr);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      } else if (storedToken) {
        try {
          const response = await api.get('/auth/me');
          setUser(response.data.data);
          localStorage.setItem('user', JSON.stringify(response.data.data));
        } catch (err) {
          console.error('Failed to load user:', err);
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  // ============================================
  // FORCED LOGOUT LISTENER
  // ============================================
  useEffect(() => {
    const handleForcedLogout = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('auth:logout', handleForcedLogout);
    return () => window.removeEventListener('auth:logout', handleForcedLogout);
  }, []);

  // ============================================
  // REGISTER
  // ============================================
  const register = async (userData) => {
    try {
      setError(null);
      const response = await api.post('/auth/register', userData);
      const { token: newToken, data } = response.data;

      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem('user', JSON.stringify(data));
      setToken(newToken);
      setUser(data);

      toast.success('Account created successfully!');
      return { success: true, data };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
      toast.error(errorMsg || 'Registration failed');
      return { success: false, error: errorMsg };
    }
  };

  // ============================================
  // LOGIN
  // ============================================
  const login = async (email, password) => {
    try {
      setError(null);

      const response = await api.post('/auth/login', { email, password });
      const responseData = response.data;

      let userData = null;
      let tokenData = null;

      if (responseData.user && responseData.token) {
        userData = responseData.user;
        tokenData = responseData.token;
      } else if (responseData.data && responseData.data.user) {
        userData = responseData.data.user;
        tokenData = responseData.data.token || responseData.data.accessToken;
      } else if (responseData.token && responseData.data) {
        userData = responseData.data;
        tokenData = responseData.token;
      } else if (responseData.data) {
        userData = responseData.data;
        tokenData = responseData.token || responseData.accessToken || responseData.data?.token;
      } else if (responseData.email || responseData._id || responseData.id) {
        userData = responseData;
        tokenData = responseData.token || responseData.accessToken;
      }

      if (!userData) {
        const errorMsg = 'Invalid login response - no user data';
        setError(errorMsg);
        toast.error(errorMsg);
        return { success: false, error: errorMsg };
      }

      if (tokenData) {
        localStorage.setItem(TOKEN_KEY, tokenData);
        sessionStorage.setItem(TOKEN_KEY, tokenData);
        setToken(tokenData);
      }

      const userString = JSON.stringify(userData);
      localStorage.setItem('user', userString);
      sessionStorage.setItem('user', userString);

      setUser(userData);

      // ✅ Set flags for welcome screen
      sessionStorage.setItem('justLoggedIn', 'true');
      sessionStorage.removeItem('welcomeShown');

      toast.success(`Welcome back, ${userData.name || 'User'}!`);
      return { success: true, user: userData, token: tokenData };
    } catch (err) {
      const errorMsg =
        err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed';
      setError(errorMsg);
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  // ============================================
  // LOGOUT - FIXED
  // ============================================
  const logout = () => {
    // ✅ Set flag BEFORE clearing
    sessionStorage.setItem('isLoggingOut', 'true');
    
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem('user');
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('justLoggedIn');
    sessionStorage.removeItem('welcomeShown');
    sessionStorage.removeItem('redirectPath');
    
    setToken(null);
    setUser(null);
    
    toast.success('Logged out successfully');
    return { success: true };
  };

  // ============================================
  // UPDATE PROFILE
  // ============================================
  const updateProfile = async (data) => {
    try {
      setError(null);
      const response = await api.put('/auth/profile', data);
      setUser(response.data.data);
      localStorage.setItem('user', JSON.stringify(response.data.data));
      toast.success('Profile updated successfully!');
      return { success: true, data: response.data.data };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
      toast.error(errorMsg || 'Failed to update profile');
      return { success: false, error: errorMsg };
    }
  };

  // ============================================
  // CHANGE PASSWORD
  // ============================================
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setError(null);
      await api.put('/auth/password', { currentPassword, newPassword });
      toast.success('Password changed successfully!');
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
      toast.error(errorMsg || 'Failed to change password');
      return { success: false, error: errorMsg };
    }
  };

  // ============================================
  // SET USER DIRECTLY
  // ============================================
  const setUserDirectly = (userData, tokenData) => {
    if (tokenData) {
      localStorage.setItem(TOKEN_KEY, tokenData);
      setToken(tokenData);
    }
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    }
    setLoading(false);
  };

  const value = {
    user,
    loading,
    setLoading,
    error,
    token,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    setUserDirectly,
    isAuthenticated: !!user,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an <AuthProvider>. Wrap your app root with it (see App.jsx).');
  }
  return ctx;
};