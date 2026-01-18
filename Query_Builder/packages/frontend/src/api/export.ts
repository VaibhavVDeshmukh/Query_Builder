import { apiClient } from './client';
import { QueryJSON } from '../types/query';

export interface ExportOptions {
  maxRows?: number;
  includeHeaders?: boolean;
  dateFormat?: string;
  numberFormat?: string;
}

export interface ExportRequest {
  queryJson: QueryJSON;
  filename?: string;
  options?: ExportOptions;
}

export interface ExportResponse {
  success: boolean;
  export: {
    id: string;
    downloadUrl: string;
    fileSize: number;
    expiresAt: string;
    rowCount: number;
  };
}

export interface ExportHistoryItem {
  id: string;
  format: 'CSV' | 'XLSX';
  filename: string;
  fileSize: number;
  rowCount: number;
  createdAt: string;
  expiresAt: string;
  downloadUrl?: string;
}

export interface ExportStats {
  totalExports: number;
  totalRows: number;
  totalSize: number;
  csvExports: number;
  xlsxExports: number;
  averageSize: number;
}

// Generate CSV export
export const exportCSV = async (request: ExportRequest): Promise<ExportResponse> => {
  const response = await apiClient.post<ExportResponse>('/export/csv', request);
  return response.data;
};

// Generate Excel export
export const exportExcel = async (request: ExportRequest): Promise<ExportResponse> => {
  const response = await apiClient.post<ExportResponse>('/export/excel', request);
  return response.data;
};

// Download export file
export const downloadExport = async (exportId: string): Promise<Blob> => {
  const response = await apiClient.get(`/export/${exportId}/download`, {
    responseType: 'blob',
  });
  return response.data;
};

// Get export history
export const getExportHistory = async (limit: number = 50): Promise<ExportHistoryItem[]> => {
  const response = await apiClient.get('/export/history', {
    params: { limit },
  });
  return response.data.exports;
};

// Get export statistics
export const getExportStats = async (
  startDate?: string,
  endDate?: string
): Promise<ExportStats> => {
  const response = await apiClient.get('/export/stats', {
    params: { startDate, endDate },
  });
  return response.data.stats;
};

// Helper function to trigger file download
export const triggerFileDownload = (blob: Blob, filename: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};