import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { getCurrentUser, checkTokenExpiration } from '../../store/slices/authSlice';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { isAuthenticated, isLoading, accessToken, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Check token expiration on route access
    dispatch(checkTokenExpiration());
    
    // If we have a token but no user, try to get current user
    if (accessToken && !user && !isLoading) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, accessToken, user, isLoading]);

  // Show loading while checking authentication
  if (isLoading || (accessToken && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};