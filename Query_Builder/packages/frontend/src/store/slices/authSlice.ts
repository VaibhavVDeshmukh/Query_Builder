import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../api/auth';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: {
    id: string;
    name: string;
    description?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface UserPermissions {
  tables: Record<string, TablePermission>;
  maxRowLimit: number;
  canExport: boolean;
  canSaveQueries: boolean;
}

export interface TablePermission {
  read: boolean;
  export: boolean;
  columns: Record<string, boolean>;
}

interface AuthState {
  user: User | null;
  permissions: UserPermissions | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  tokenExpiresAt: number | null;
}

// Helper function to get tokens from localStorage
const getStoredTokens = () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    const tokenExpiresAt = localStorage.getItem('tokenExpiresAt');
    
    return {
      accessToken,
      refreshToken,
      tokenExpiresAt: tokenExpiresAt ? parseInt(tokenExpiresAt, 10) : null,
    };
  } catch {
    return {
      accessToken: null,
      refreshToken: null,
      tokenExpiresAt: null,
    };
  }
};

// Helper function to store tokens in localStorage
const storeTokens = (accessToken: string, refreshToken: string, expiresIn: number) => {
  const expiresAt = Date.now() + (expiresIn * 1000);
  
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  localStorage.setItem('tokenExpiresAt', expiresAt.toString());
  
  return expiresAt;
};

// Helper function to clear tokens from localStorage
const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('tokenExpiresAt');
};

const storedTokens = getStoredTokens();

const initialState: AuthState = {
  user: null,
  permissions: null,
  accessToken: storedTokens.accessToken,
  refreshToken: storedTokens.refreshToken,
  tokenExpiresAt: storedTokens.tokenExpiresAt,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await authApi.login(credentials);
      
      // Store tokens in localStorage
      const expiresAt = storeTokens(
        response.tokens.accessToken,
        response.tokens.refreshToken,
        response.tokens.expiresIn
      );
      
      return {
        user: response.user,
        accessToken: response.tokens.accessToken,
        refreshToken: response.tokens.refreshToken,
        tokenExpiresAt: expiresAt,
      };
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 'Login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.getCurrentUser();
      
      // Fetch user permissions separately
      const { permissionsApi } = await import('../../api/permissions');
      const permissionsResponse = await permissionsApi.getUserPermissions();
      
      return {
        user: response.user,
        permissions: permissionsResponse.permissions,
      };
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 'Failed to get user';
      return rejectWithValue(errorMessage);
    }
  }
);

export const refreshAccessToken = createAsyncThunk(
  'auth/refreshAccessToken',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: AuthState };
      const { refreshToken } = state.auth;
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }
      
      const response = await authApi.refreshToken(refreshToken);
      
      // Update stored access token
      const expiresAt = Date.now() + (response.expiresIn * 1000);
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('tokenExpiresAt', expiresAt.toString());
      
      return {
        accessToken: response.accessToken,
        tokenExpiresAt: expiresAt,
      };
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 'Token refresh failed';
      return rejectWithValue(errorMessage);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.permissions = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.tokenExpiresAt = null;
      state.isAuthenticated = false;
      state.error = null;
      clearTokens();
    },
    clearError: (state) => {
      state.error = null;
    },
    setTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken: string; expiresIn: number }>) => {
      const { accessToken, refreshToken, expiresIn } = action.payload;
      const expiresAt = storeTokens(accessToken, refreshToken, expiresIn);
      
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.tokenExpiresAt = expiresAt;
    },
    checkTokenExpiration: (state) => {
      if (state.tokenExpiresAt && Date.now() >= state.tokenExpiresAt) {
        // Token has expired, clear auth state
        state.user = null;
        state.permissions = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.tokenExpiresAt = null;
        state.isAuthenticated = false;
        clearTokens();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.tokenExpiresAt = action.payload.tokenExpiresAt;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Get current user
      .addCase(getCurrentUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.permissions = action.payload.permissions;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
        state.user = null;
        state.permissions = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.tokenExpiresAt = null;
        clearTokens();
      })
      // Refresh token
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.tokenExpiresAt = action.payload.tokenExpiresAt;
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        // Refresh failed, logout user
        state.user = null;
        state.permissions = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.tokenExpiresAt = null;
        state.isAuthenticated = false;
        clearTokens();
      });
  },
});

export const { logout, clearError, setTokens, checkTokenExpiration } = authSlice.actions;
export default authSlice.reducer;