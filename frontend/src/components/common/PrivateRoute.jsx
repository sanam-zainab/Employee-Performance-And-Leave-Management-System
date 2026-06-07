import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Redirects to /login if not authenticated
export const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? (children || <Outlet />) : <Navigate to="/login" replace />;
};

// Redirects if user's role is not in allowed list
// Usage: <RoleRoute roles={['admin', 'manager']} />
export const RoleRoute = ({ roles, children }) => {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children || <Outlet />;
};
