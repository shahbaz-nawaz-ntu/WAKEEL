// src/components/ProtectedRoute.jsx
import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // ✅ Check flags ONCE at mount
  const [flags] = useState(() => ({
    justLoggedIn: sessionStorage.getItem('justLoggedIn') === 'true',
    welcomeShown: sessionStorage.getItem('welcomeShown') === 'true',
    isLoggingOut: sessionStorage.getItem('isLoggingOut') === 'true',
  }));

  // ✅ Effect to handle logout redirect
  useEffect(() => {
    if (flags.isLoggingOut) {
      sessionStorage.removeItem('isLoggingOut');
      // Force navigation
      navigate('/login', { replace: true });
      // Also try window location as fallback
      window.location.href = '/login';
    }
  }, [flags.isLoggingOut, navigate]);

  // ✅ If just logged in and welcome NOT shown, show children (welcome screen)
  if (flags.justLoggedIn && !flags.welcomeShown) {
    return children;
  }

  // ✅ If loading, show loading spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#3282B8] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-[#6B7280] text-sm mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  // ✅ If no user, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Role-based access control
  if (requiredRole) {
    const userRole = user?.role || user?.userType || '';

    if (requiredRole === 'admin') {
      const adminRoles = ['admin', 'Admin', 'ADMIN'];
      if (!adminRoles.includes(userRole)) {
        toast.error('Access denied. Admin only.');
        return <Navigate to="/dashboard" replace />;
      }
    }

    if (requiredRole === 'associate') {
      const associateRoles = ['associate', 'Associate'];
      if (!associateRoles.includes(userRole)) {
        toast.error('Access denied. Associates only.');
        return <Navigate to="/dashboard" replace />;
      }
    }
  }

  return children;
};

export default ProtectedRoute;