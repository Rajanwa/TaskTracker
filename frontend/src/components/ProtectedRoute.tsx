// components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentUser, isAuthenticated, getCurrentCompany, hasPermission } from '../utils/auth';
import { UserPermissions } from '../types/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
  requiredPermission?: keyof UserPermissions;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole,
  requiredPermission 
}) => {
  const currentUser = getCurrentUser();
  const isAuth = isAuthenticated();
  const currentCompany = getCurrentCompany();

  // Check if company is selected
  if (!currentCompany) {
    return <Navigate to="/company-login" replace />;
  }

  // If user is not authenticated, redirect to login
  if (!isAuth || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Check if user is active
  if (currentUser.status === 'inactive') {
    return <Navigate to="/login" replace state={{ message: 'Your account has been deactivated by administrator.' }} />;
  }

  // Check specific permissions if required
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" replace state={{ 
      message: `Access denied: You don't have permission to access this feature. Please contact your administrator.` 
    }} />;
  }

  // If route requires specific role and user doesn't have it
  if (requiredRole && currentUser.role !== requiredRole) {
    // Redirect to appropriate dashboard based on user role
    const redirectPath = currentUser.role === 'admin' ? '/admin_d' : '/user_d';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;