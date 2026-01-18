import { render, act, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { AuthProvider } from '../AuthProvider';
import authReducer from '../../../store/slices/authSlice';
import notificationReducer from '../../../store/slices/notificationSlice';

// Mock the auth actions
jest.mock('../../../store/slices/authSlice', () => {
  const actual = jest.requireActual('../../../store/slices/authSlice');
  return {
    ...actual,
    getCurrentUser: jest.fn(() => ({
      type: 'auth/getCurrentUser/pending',
    })),
    refreshAccessToken: jest.fn(() => ({
      type: 'auth/refreshAccessToken/pending',
    })),
    checkTokenExpiration: jest.fn(() => ({
      type: 'auth/checkTokenExpiration',
    })),
  };
});

const mockUser = {
  id: '1',
  email: 'test@example.com',
  firstName: 'John',
  lastName: 'Doe',
  role: {
    id: 'role1',
    name: 'Admin',
  },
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

const renderWithStore = (initialState = {}) => {
  const store = createMockStore(initialState);
  const TestComponent = () => <div>Test Content</div>;
  
  return {
    ...render(
      <Provider store={store}>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </Provider>
    ),
    store,
  };
};

describe('AuthProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders children correctly', () => {
    const { getByText } = renderWithStore();
    expect(getByText('Test Content')).toBeInTheDocument();
  });

  it('dispatches getCurrentUser when has token but no user', async () => {
    const { getCurrentUser } = require('../../../store/slices/authSlice');
    
    renderWithStore({
      accessToken: 'token',
      user: null,
    });

    await waitFor(() => {
      expect(getCurrentUser).toHaveBeenCalled();
    });
  });

  it('dispatches checkTokenExpiration on mount', async () => {
    const { checkTokenExpiration } = require('../../../store/slices/authSlice');
    
    renderWithStore({
      accessToken: 'token',
      user: mockUser,
    });

    await waitFor(() => {
      expect(checkTokenExpiration).toHaveBeenCalled();
    });
  });

  it('sets up token refresh interval when authenticated', async () => {
    const { refreshAccessToken } = require('../../../store/slices/authSlice');
    
    const futureExpiration = Date.now() + 10 * 60 * 1000; // 10 minutes from now
    
    renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
      refreshToken: 'refresh-token',
      tokenExpiresAt: futureExpiration,
    });

    // Fast-forward time to trigger interval
    act(() => {
      jest.advanceTimersByTime(60000); // 1 minute
    });

    await waitFor(() => {
      expect(refreshAccessToken).toHaveBeenCalled();
    });
  });

  it('refreshes token when close to expiration', async () => {
    const { refreshAccessToken } = require('../../../store/slices/authSlice');
    
    // Token expires in 2 minutes (less than 5 minute buffer)
    const soonExpiration = Date.now() + 2 * 60 * 1000;
    
    renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
      refreshToken: 'refresh-token',
      tokenExpiresAt: soonExpiration,
    });

    await waitFor(() => {
      expect(refreshAccessToken).toHaveBeenCalled();
    });
  });

  it('does not refresh token when not close to expiration', () => {
    const { refreshAccessToken } = require('../../../store/slices/authSlice');
    
    // Token expires in 10 minutes (more than 5 minute buffer)
    const futureExpiration = Date.now() + 10 * 60 * 1000;
    
    renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
      refreshToken: 'refresh-token',
      tokenExpiresAt: futureExpiration,
    });

    // Should not call refresh immediately
    expect(refreshAccessToken).not.toHaveBeenCalled();
  });

  it('handles window focus event', async () => {
    const { refreshAccessToken } = require('../../../store/slices/authSlice');
    
    const soonExpiration = Date.now() + 2 * 60 * 1000;
    
    renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
      refreshToken: 'refresh-token',
      tokenExpiresAt: soonExpiration,
    });

    // Clear previous calls
    refreshAccessToken.mockClear();

    // Simulate window focus
    act(() => {
      window.dispatchEvent(new Event('focus'));
    });

    await waitFor(() => {
      expect(refreshAccessToken).toHaveBeenCalled();
    });
  });

  it('handles visibility change event', async () => {
    const { refreshAccessToken } = require('../../../store/slices/authSlice');
    
    const soonExpiration = Date.now() + 2 * 60 * 1000;
    
    renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
      refreshToken: 'refresh-token',
      tokenExpiresAt: soonExpiration,
    });

    // Clear previous calls
    refreshAccessToken.mockClear();

    // Mock document.visibilityState
    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      writable: true,
    });

    // Simulate visibility change
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await waitFor(() => {
      expect(refreshAccessToken).toHaveBeenCalled();
    });
  });

  it('handles storage change event for logout', () => {
    const { logout } = require('../../../store/slices/authSlice');
    
    renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
    });

    // Simulate storage change (token removed in another tab)
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'accessToken',
          newValue: null,
          oldValue: 'token',
        })
      );
    });

    expect(logout).toHaveBeenCalled();
  });

  it('does not set up intervals when not authenticated', () => {
    const { refreshAccessToken } = require('../../../store/slices/authSlice');
    
    renderWithStore({
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
    });

    // Fast-forward time
    act(() => {
      jest.advanceTimersByTime(60000);
    });

    expect(refreshAccessToken).not.toHaveBeenCalled();
  });

  it('cleans up intervals on unmount', () => {
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    
    const { unmount } = renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
      refreshToken: 'refresh-token',
      tokenExpiresAt: Date.now() + 10 * 60 * 1000,
    });

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });

  it('removes event listeners on unmount', () => {
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    
    const { unmount } = renderWithStore({
      isAuthenticated: true,
      accessToken: 'token',
    });

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('focus', expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });
});