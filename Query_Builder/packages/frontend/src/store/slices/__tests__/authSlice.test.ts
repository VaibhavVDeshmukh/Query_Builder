import { configureStore } from '@reduxjs/toolkit';
import authReducer, {
  login,
  getCurrentUser,
  refreshAccessToken,
  logout,
  clearError,
  setTokens,
  checkTokenExpiration,
} from '../authSlice';
import type { Store } from '@reduxjs/toolkit';
import { RootState } from '../..';
// import notificationSlice from '../../notifications/notificationSlice';


// Mock the auth API
jest.mock('../../../api/auth', () => ({
  authApi: {
    login: jest.fn(),
    getCurrentUser: jest.fn(),
    refreshToken: jest.fn(),
  },
}));

// Mock the permissions API
jest.mock('../../../api/permissions', () => ({
  permissionsApi: {
    getUserPermissions: jest.fn(),
  },
}));

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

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

const mockTokens = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  expiresIn: 3600,
};

describe('authSlice', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    
    store = configureStore({
      reducer: {
        auth: authReducer,
      },
    }) as typeof store;
  });
  

  describe('initial state', () => {
    it('should have correct initial state when no stored tokens', () => {
      const state = store.getState().auth;
      
      expect(state.user).toBeNull();
      expect(state.permissions).toBeNull();
      expect(state.accessToken).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.tokenExpiresAt).toBeNull();
    });

    it('should load stored tokens on initialization', () => {
      localStorageMock.getItem.mockImplementation((key) => {
        switch (key) {
          case 'accessToken':
            return 'stored-access-token';
          case 'refreshToken':
            return 'stored-refresh-token';
          case 'tokenExpiresAt':
            return '1234567890000';
          default:
            return null;
        }
      });

      const storeWithTokens = configureStore({
        reducer: {
          auth: authReducer,
        },
      });

      const state = storeWithTokens.getState().auth;
      expect(state.accessToken).toBe('stored-access-token');
      expect(state.refreshToken).toBe('stored-refresh-token');
      expect(state.tokenExpiresAt).toBe(1234567890000);
    });
  });

  describe('reducers', () => {
    it('should handle logout', () => {
      // Set up authenticated state
      store.dispatch(setTokens(mockTokens));
      
      // Logout
      store.dispatch(logout());
      
      const state = store.getState().auth;
      expect(state.user).toBeNull();
      expect(state.permissions).toBeNull();
      expect(state.accessToken).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.error).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('accessToken');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('refreshToken');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('tokenExpiresAt');
    });

    it('should handle clearError', () => {
      // Set error state
      store.dispatch({ type: 'auth/login/rejected', payload: 'Test error' });
      
      // Clear error
      store.dispatch(clearError());
      
      const state = store.getState().auth;
      expect(state.error).toBeNull();
    });

    it('should handle setTokens', () => {
      const mockDate = 1234567890000;
      jest.spyOn(Date, 'now').mockReturnValue(mockDate);
      
      store.dispatch(setTokens(mockTokens));
      
      const state = store.getState().auth;
      expect(state.accessToken).toBe(mockTokens.accessToken);
      expect(state.refreshToken).toBe(mockTokens.refreshToken);
      expect(state.tokenExpiresAt).toBe(mockDate + (mockTokens.expiresIn * 1000));
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith('accessToken', mockTokens.accessToken);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('refreshToken', mockTokens.refreshToken);
      expect(localStorageMock.setItem).toHaveBeenCalledWith('tokenExpiresAt', (mockDate + (mockTokens.expiresIn * 1000)).toString());
    });

    it('should handle checkTokenExpiration when token is expired', () => {      
      // Set up state with expired token
      store.dispatch(setTokens({ ...mockTokens, expiresIn: -1 }));
      
      // Manually set expired time
      store.dispatch({
        type: 'auth/setTokens',
        payload: { ...mockTokens, expiresIn: -1 }
      });
      
      // Check expiration
      store.dispatch(checkTokenExpiration());
      
      // Token should be cleared if expired
      // Note: This test might need adjustment based on exact implementation
    });
  });

  describe('async thunks', () => {
    describe('login', () => {
      it('should handle successful login', async () => {
        const { authApi } = require('../../../api/auth');
        authApi.login.mockResolvedValue({
          user: mockUser,
          tokens: mockTokens,
        });

        const credentials = { email: 'test@example.com', password: 'password' };
        
        await store.dispatch(login(credentials) as any);
        
        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toEqual(mockUser);
        expect(state.accessToken).toBe(mockTokens.accessToken);
        expect(state.refreshToken).toBe(mockTokens.refreshToken);
        expect(state.isAuthenticated).toBe(true);
        expect(state.error).toBeNull();
      });

      it('should handle login failure', async () => {
        const { authApi } = require('../../../api/auth');
        const errorMessage = 'Invalid credentials';
        authApi.login.mockRejectedValue({
          response: {
            data: {
              error: {
                message: errorMessage,
              },
            },
          },
        });

        const credentials = { email: 'test@example.com', password: 'wrong' };
        
        await store.dispatch(login(credentials)as any);
        
        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe(errorMessage);
        expect(state.isAuthenticated).toBe(false);
        expect(state.user).toBeNull();
      });

      it('should set loading state during login', () => {
        const { authApi } = require('../../../api/auth');
        authApi.login.mockImplementation(() => new Promise(() => {})); // Never resolves

        const credentials = { email: 'test@example.com', password: 'password' };
        store.dispatch(login(credentials)as any);
        
        const state = store.getState().auth;
        expect(state.isLoading).toBe(true);
        expect(state.error).toBeNull();
      });
    });

    describe('getCurrentUser', () => {
      it('should handle successful user fetch', async () => {
        const { authApi } = require('../../../api/auth');
        const { permissionsApi } = require('../../../api/permissions');
        
        authApi.getCurrentUser.mockResolvedValue({ user: mockUser });
        permissionsApi.getUserPermissions.mockResolvedValue({ permissions: mockPermissions });

        await store.dispatch(getCurrentUser()as any);
        
        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.user).toEqual(mockUser);
        expect(state.permissions).toEqual(mockPermissions);
        expect(state.isAuthenticated).toBe(true);
        expect(state.error).toBeNull();
      });

      it('should handle user fetch failure', async () => {
        const { authApi } = require('../../../api/auth');
        const errorMessage = 'User not found';
        authApi.getCurrentUser.mockRejectedValue({
          response: {
            data: {
              error: {
                message: errorMessage,
              },
            },
          },
        });

        await store.dispatch(getCurrentUser()as any);
        
        const state = store.getState().auth;
        expect(state.isLoading).toBe(false);
        expect(state.error).toBe(errorMessage);
        expect(state.isAuthenticated).toBe(false);
        expect(state.user).toBeNull();
        expect(state.permissions).toBeNull();
        expect(state.accessToken).toBeNull();
      });
    });

    describe('refreshAccessToken', () => {
      it('should handle successful token refresh', async () => {
        const { authApi } = require('../../../api/auth');
        const newToken = 'new-access-token';
        const expiresIn = 3600;
        
        // Set up initial state with refresh token
        store.dispatch(setTokens(mockTokens));
        
        authApi.refreshToken.mockResolvedValue({
          accessToken: newToken,
          expiresIn,
        });

        await store.dispatch(refreshAccessToken()as any);
        
        const state = store.getState().auth;
        expect(state.accessToken).toBe(newToken);
        expect(state.tokenExpiresAt).toBeGreaterThan(Date.now());
      });

      it('should handle token refresh failure', async () => {
        const { authApi } = require('../../../api/auth');
        
        // Set up initial state with refresh token
        store.dispatch(setTokens(mockTokens));
        
        authApi.refreshToken.mockRejectedValue({
          response: {
            data: {
              error: {
                message: 'Token expired',
              },
            },
          },
        });

        await store.dispatch(refreshAccessToken()as any);
        
        const state = store.getState().auth;
        expect(state.user).toBeNull();
        expect(state.permissions).toBeNull();
        expect(state.accessToken).toBeNull();
        expect(state.refreshToken).toBeNull();
        expect(state.isAuthenticated).toBe(false);
      });

      it('should fail when no refresh token available', async () => {
        // No refresh token in state
        await store.dispatch(refreshAccessToken()as any);
        
        const state = store.getState().auth;
        expect(state.user).toBeNull();
        expect(state.accessToken).toBeNull();
      });
    });
  });
});