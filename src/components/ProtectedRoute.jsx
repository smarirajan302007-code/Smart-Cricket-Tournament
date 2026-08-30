import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loading } from './Loading';

export const ProtectedRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loading fullPage text="Verifying Admin credentials..." />;
  }

  if (!isAdmin) {
    // Redirect to login page and preserve where they were trying to go
    return <Navigate to="/login" state={{ from: location.pathname, requiresAuth: true }} replace />;
  }

  return children;
};

export default ProtectedRoute;
