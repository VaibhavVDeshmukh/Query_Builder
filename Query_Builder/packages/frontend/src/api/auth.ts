import { apiClient } from './client';
import { User } from '../store/slices/authSlice';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export interface RefreshTokenResponse {
  accessToken: string;
  expiresIn: number;
}

export interface UserProfileResponse {
  user: User;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data.data; // Extract data from standardized response
  },

  getCurrentUser: async (): Promise<UserProfileResponse> => {
    const response = await apiClient.get('/auth/me');
    return response.data.data; // Extract data from standardized response
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return response.data.data; // Extract data from standardized response
  },
};