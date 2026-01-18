import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { ProtectedRoute } from '../ProtectedRoute';
import authReducer from '../../../store/slices/authSlice';
import notificationReducer from '../../../store/slices/notificationSlice';

const mockUser = {
  id: '1',
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  role: {
    id: 'role1',
    name: 'Admin',
    description: 'Administrator role',
  },
};

const mockPermissions = {
  tables: {},
  maxRowLimit: 1000,
  canExport: true,
  canSaveQueries: true,
};

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      notifications: notificationReducer,
    },
    preloadedState: {
      auth: {
        user: null,
        permissions: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        tokenExpiresAt: null,
        ...initialState,
      },
      notifications: {
        notifications: [],
      },
    },
  });
};

const renderWithRouter = (component: React.ReactElement, initialState = {}) => {
  const store = createMockStore(initialState);
  return {
    ...render(
      <Provider store={store}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route path="/dashboard" element={component} />
          </Routes>
        </BrowserRouter>
      </Provider>
    ),
    store,
  };
};

// Mock the getCurrentUser action
jest.mock('../../../store/slices/authSlice', () => {
  const actual = jest.requireActual('../../../store/slices/authSlice');
  return {
    ...actual,
    getCurrentUser: jest.fn(() => ({
      type: 'auth/getCurrentUser/pending',
    })),
    checkTokenExpiration: jest.fn(() => ({
      type: 'auth/checkTokenExpiration',
    })),
  };
});

describe('ProtectedRoute', () => {
  const ProtectedContent = () => <div>Protected Content</div>;

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset window location
    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/dashboard',
      },
      writable: true,
    });
  });

  it('redirects to login when not authenticated', () => {
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('redirects to login when no access token', () => {
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      { isAuthenticated: true, accessToken: null }
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('shows loading spinner when loading', () => {
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      { isLoading: true, accessToken: 'token' }
    );

    expect(screen.getByRole('status')).toBeInTheDocument(); // LoadingSpinner has role="status"
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('shows loading spinner when has token but no user', () => {
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      { 
        accessToken: 'token',
        user: null,
        isLoading: false,
      }
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders protected content when authenticated with user', () => {
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        accessToken: 'token',
        user: mockUser,
        permissions: mockPermissions,
      }
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  it('dispatches getCurrentUser when has token but no user', async () => {
    const { getCurrentUser } = require('../../../store/slices/authSlice');
    
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      {
        accessToken: 'token',
        user: null,
        isLoading: false,
      }
    );

    await waitFor(() => {
      expect(getCurrentUser).toHaveBeenCalled();
    });
  });

  it('dispatches checkTokenExpiration on mount', async () => {
    const { checkTokenExpiration } = require('../../../store/slices/authSlice');
    
    renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        accessToken: 'token',
        user: mockUser,
      }
    );

    await waitFor(() => {
      expect(checkTokenExpiration).toHaveBeenCalled();
    });
  });

  it('handles authentication state changes', () => {
    const { rerender } = renderWithRouter(
      <ProtectedRoute>
        <ProtectedContent />
      </ProtectedRoute>,
      { isAuthenticated: false }
    );

    // Initially should show login
    expect(screen.getByText('Login Page')).toBeInTheDocument();

    // Re-render with authenticated state
    const store = createMockStore({
      isAuthenticated: true,
      accessToken: 'token',
      user: mockUser,
      permissions: mockPermissions,
    });

    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <ProtectedContent />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});