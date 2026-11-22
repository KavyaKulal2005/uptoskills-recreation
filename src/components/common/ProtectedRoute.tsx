import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { db, UserRole } from '../../services/databaseService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** If provided, user must have this role (or admin) to access the route */
  requiredRole?: UserRole;
}

export const isSessionAuthorized = (role: UserRole | undefined, requiredRole?: UserRole): boolean => {
  if (!role) return false;
  return !requiredRole || role === requiredRole || role === 'admin';
};

/**
 * Guards a route so that only authenticated users can access it.
 * Unauthenticated visitors are redirected to /login, with the
 * original destination saved so they are redirected back after sign-in.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const location = useLocation();
  const session = db.getActiveSession();

  if (!session) {
    // Not authenticated — redirect to login, preserving intended destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isSessionAuthorized(session.role, requiredRole)) {
    // Authenticated but wrong role — redirect to home
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
