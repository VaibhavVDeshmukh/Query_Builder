import { apiClient } from './client';
import { QueryJSON, QueryResponse, ResponseData } from '../types/query';

export interface QueryExecutionRequest {
  query: QueryJSON;
}

export interface QueryExecutionResponse {
  data: ResponseData;
}

// Execute a query
export const executeQuery = async (query: QueryJSON): Promise<QueryResponse> => {
  const response = await apiClient.post<QueryExecutionResponse>('/query/run', { query });
  return response.data.data.result;
};

// Validate a query without executing it
export const validateQuery = async (query: QueryJSON): Promise<{ isValid: boolean; errors: string[] }> => {
  const response = await apiClient.post('/query/validate', { query });
  return response.data;
};