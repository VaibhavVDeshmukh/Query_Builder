import { apiClient } from './client';
import { QueryJSON } from '../types/query';

// Saved query types
export interface SavedQuery {
  id: string;
  name: string;
  description?: string;
  queryJson: QueryJSON;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface SavedQueryCreateRequest {
  name: string;
  description?: string;
  queryJson: QueryJSON;
}

export interface SavedQueryUpdateRequest {
  name?: string;
  description?: string;
  queryJson?: QueryJSON;
}

export interface SavedQueriesListResponse {
  queries: SavedQuery[];
  totalCount: number;
}

export interface ApiResponse {
  success: boolean;
  data: QueryItem[];
  pagination: Pagination;
}

export interface QueryItem {
  id: string;
  name: string;
  description: string;
  queryJson: any;
  createdAt: string;   // ISO date string
  updatedAt: string;   // ISO date string
}

export interface Pagination {
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

// API functions
export const getSavedQueries = async (params?: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<ApiResponse> => {
  const response = await apiClient.get('/queries/my', { params });
  return response.data;
};

export const getSavedQuery = async (id: string): Promise<SavedQuery> => {
  const response = await apiClient.get(`/queries/${id}`);
  return response.data;
};

export const createSavedQuery = async (data: SavedQueryCreateRequest): Promise<SavedQuery> => {
  const response = await apiClient.post('/queries/save', data);
  return response.data;
};

export const updateSavedQuery = async (id: string, data: SavedQueryUpdateRequest): Promise<SavedQuery> => {
  const response = await apiClient.put(`/queries/${id}`, data);
  return response.data;
};

export const deleteSavedQuery = async (id: string): Promise<void> => {
  await apiClient.delete(`/queries/${id}`);
};

export const getQueryVersionHistory = async (id: string): Promise<SavedQuery[]> => {
  const response = await apiClient.get(`/queries/${id}/versions`);
  return response.data;
};

export const revertToQueryVersion = async (id: string, versionId: string): Promise<SavedQuery> => {
  const response = await apiClient.post(`/queries/${id}/revert/${versionId}`);
  return response.data;
};