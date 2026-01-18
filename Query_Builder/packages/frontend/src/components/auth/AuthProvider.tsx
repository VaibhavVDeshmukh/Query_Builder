import React, { useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getCurrentUser, refreshAccessToken, logout, checkTokenExpiration } from '../../store/slices/authSlice';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { accessToken, refreshToken, isAuthenticated, user, tokenExpiresAt } = useAppSelector((state) => state.auth);

  // Token refresh interval (5 minutes before expiration)
  const REFRESH_BUFFER = 5 * 60 * 1000; // 5 minutes in milliseconds

  // Function to check if token needs refresh
  const shouldRefreshToken = useCallback(() => {
    if (!tokenExpiresAt || !refreshToken) return false;
    
    // Refresh if token expires within the buffer time
    return Date.now() >= (tokenExpiresAt - REFRESH_BUFFER);
  }, [tokenExpiresAt, refreshToken]);

  // Function to check and refresh token
  const checkAndRefreshToken = useCallback(async () => {
    if (!accessToken || !refreshToken) return;

    // Check if token is expired or needs refresh
    dispatch(checkTokenExpiration());
    
    if (shouldRefreshToken()) {
      try {
        await dispatch(refreshAccessToken()).unwrap();
      } catch (error) {
        console.error('Token refresh failed:', error);
        // AuthProvider will handle logout through Redux state
      }
    }
  }, [dispatch, accessToken, refreshToken, shouldRefreshToken]);

  // Initialize authentication on app start
  useEffect(() => {
    const initializeAuth = async () => {
      // Check token expiration first
      dispatch(checkTokenExpiration());
      
      // If we have a token but no user, try to get current user
      if (accessToken && !user) {
        try {
          await dispatch(getCurrentUser()).unwrap();
        } catch (error) {
          console.error('Failed to get current user:', error);
          // Error handling is done in the Redux slice
        }
      }
    };

    initializeAuth();
  }, [dispatch, accessToken, user]);

  // Set up automatic token refresh
  useEffect(() => {
    if (!isAuthenticated || !accessToken || !refreshToken) return;

    // Initial check
    checkAndRefreshToken();

    // Set up interval for periodic token refresh checks
    const refreshInterval = setInterval(() => {
      checkAndRefreshToken();
    }, 60000); // Check every minute

    return () => {
      clearInterval(refreshInterval);
    };
  }, [isAuthenticated, accessToken, refreshToken, checkAndRefreshToken]);

  // Handle window focus (user returns to tab)
  useEffect(() => {
    const handleFocus = () => {
      if (isAuthenticated) {
        checkAndRefreshToken();
      }
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, checkAndRefreshToken]);

  // Handle storage events (user logs out in another tab)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'accessToken' && e.newValue === null) {
        // Token was removed in another tab, logout this tab too
        dispatch(logout());
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [dispatch]);

  // Handle page visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        // Page became visible, check if token needs refresh
        checkAndRefreshToken();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, checkAndRefreshToken]);

  return <>{children}</>;
};