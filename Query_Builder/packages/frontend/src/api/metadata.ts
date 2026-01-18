import { apiClient } from './client';
import { DatabaseSchema, UserPermissions } from '../types/query';

export interface MetadataResponse {
  schema: DatabaseSchema;
  permissions: UserPermissions;
}

// Get database metadata and user permissions
export const getMetadata = async (): Promise<MetadataResponse> => {
  const response = await apiClient.get('/metadata');
  return response.data.data;
};

// Refresh database schema
export const refreshSchema = async (): Promise<void> => {
  await apiClient.post('/metadata/refresh');
};

// Get specific table metadata
export const getTableMetadata = async (tableName: string) => {
  const response = await apiClient.get(`/metadata/tables/${tableName}`);
  return response.data;
};