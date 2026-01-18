import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { exportCSV, exportExcel, ExportRequest, ExportOptions } from '../../api/export';
import { getSavedQueries, SavedQuery } from '../../api/savedQueries';
import { QueryJSON } from '../../types/query';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { useNotifications } from '../../hooks/useNotifications';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onExportComplete: () => void;
  initialQuery?: QueryJSON;
  initialFilename?: string;
}

type ExportFormat = 'CSV' | 'XLSX';

interface ExportProgress {
  status: 'idle' | 'preparing' | 'generating' | 'complete' | 'error';
  message: string;
  progress?: number;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({
  isOpen,
  onClose,
  onExportComplete,
  initialQuery,
  initialFilename = '',
}) => {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('CSV');
  const [filename, setFilename] = useState(initialFilename);
  const [selectedQuery, setSelectedQuery] = useState<QueryJSON | null>(initialQuery || null);
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);
  const [loadingSavedQueries, setLoadingSavedQueries] = useState(false);
  const [showSavedQueries, setShowSavedQueries] = useState(!initialQuery);
  const [exportProgress, setExportProgress] = useState<ExportProgress>({
    status: 'idle',
    message: '',
  });
  
  // Export options
  const [maxRows, setMaxRows] = useState<number>(10000);
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD');
  const [numberFormat, setNumberFormat] = useState('en-US');

  const { showSuccessNotification, showErrorNotification } = useNotifications();

  // Load saved queries when dialog opens
  useEffect(() => {
    if (isOpen && showSavedQueries) {
      loadSavedQueries();
    }
  }, [isOpen, showSavedQueries]);

  // Reset state when dialog closes
  useEffect(() => {
    if (!isOpen) {
      setExportProgress({ status: 'idle', message: '' });
      setFilename(initialFilename);
      setSelectedQuery(initialQuery || null);
      setShowSavedQueries(!initialQuery);
    }
  }, [isOpen, initialQuery, initialFilename]);

  const loadSavedQueries = async () => {
    setLoadingSavedQueries(true);
    try {
      const response = await getSavedQueries({ limit: 50 });
      setSavedQueries(response.queries);
    } catch (error) {
      console.error('Failed to load saved queries:', error);
      showErrorNotification('Failed to load saved queries');
    } finally {
      setLoadingSavedQueries(false);
    }
  };

  // Export mutations
  const csvExportMutation = useMutation({
    mutationFn: exportCSV,
    onSuccess: (response) => {
      setExportProgress({
        status: 'complete',
        message: 'Export completed successfully!',
      });
      showSuccessNotification('CSV export completed');
      
      // Trigger download
      if (response.export.downloadUrl) {
        window.open(response.export.downloadUrl, '_blank');
      }
      
      setTimeout(() => {
        onExportComplete();
      }, 1500);
    },
    onError: (error) => {
      setExportProgress({
        status: 'error',
        message: error instanceof Error ? error.message : 'Export failed',
      });
      showErrorNotification('Export failed');
    },
  });

  const excelExportMutation = useMutation({
    mutationFn: exportExcel,
    onSuccess: (response) => {
      setExportProgress({
        status: 'complete',
        message: 'Export completed successfully!',
      });
      showSuccessNotification('Excel export completed');
      
      // Trigger download
      if (response.export.downloadUrl) {
        window.open(response.export.downloadUrl, '_blank');
      }
      
      setTimeout(() => {
        onExportComplete();
      }, 1500);
    },
    onError: (error) => {
      setExportProgress({
        status: 'error',
        message: error instanceof Error ? error.message : 'Export failed',
      });
      showErrorNotification('Export failed');
    },
  });

  const handleExport = async () => {
    if (!selectedQuery) {
      showErrorNotification('Please select a query to export');
      return;
    }

    const options: ExportOptions = {
      maxRows,
      includeHeaders,
      dateFormat,
      numberFormat,
    };

    const request: ExportRequest = {
      queryJson: selectedQuery,
      filename: filename.trim() || undefined,
      options,
    };

    setExportProgress({
      status: 'preparing',
      message: 'Preparing export...',
    });

    // Simulate progress updates
    setTimeout(() => {
      setExportProgress({
        status: 'generating',
        message: `Generating ${selectedFormat} file...`,
        progress: 50,
      });
    }, 500);

    if (selectedFormat === 'CSV') {
      csvExportMutation.mutate(request);
    } else {
      excelExportMutation.mutate(request);
    }
  };

  const handleSelectQuery = (query: SavedQuery) => {
    setSelectedQuery(query.queryJson);
    setFilename(query.name.replace(/[^a-zA-Z0-9-_]/g, '_'));
    setShowSavedQueries(false);
  };

  const getQuerySummary = (queryJson: QueryJSON) => {
    const parts = [];
    
    if (queryJson.select?.length) {
      parts.push(`${queryJson.select.length} column${queryJson.select.length !== 1 ? 's' : ''}`);
    }
    
    if (queryJson.from) {
      parts.push(`from ${queryJson.from}`);
    }
    
    if (queryJson.joins?.length) {
      parts.push(`${queryJson.joins.length} join${queryJson.joins.length !== 1 ? 's' : ''}`);
    }
    
    if (queryJson.where?.length) {
      parts.push(`${queryJson.where.length} filter${queryJson.where.length !== 1 ? 's' : ''}`);
    }
    
    return parts.join(', ') || 'Empty query';
  };

  const isExporting = csvExportMutation.isPending || excelExportMutation.isPending;
  const canExport = selectedQuery && !isExporting;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Export Data
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
              disabled={isExporting}
            >
              ✕
            </Button>
          </div>

          {/* Query Selection */}
          {showSavedQueries ? (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Select Query to Export</h3>
              
              {loadingSavedQueries ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner size="md" />
                  <span className="ml-3 text-gray-600">Loading saved queries...</span>
                </div>
              ) : savedQueries.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">No saved queries available</p>
                  <Button variant="outline" onClick={onClose}>
                    Create a Query First
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {savedQueries.map((query) => (
                    <div
                      key={query.id}
                      className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
                      onClick={() => handleSelectQuery(query)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">{query.name}</h4>
                          {query.description && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {query.description}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-2">
                            {getQuerySummary(query.queryJson)}
                          </p>
                        </div>
                        <Badge variant="secondary" className="ml-2">
                          {query.queryJson.from}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : selectedQuery ? (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium text-gray-900">Selected Query</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSavedQueries(true)}
                  disabled={isExporting}
                >
                  Change Query
                </Button>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">{getQuerySummary(selectedQuery)}</p>
              </div>
            </div>
          ) : null}

          {selectedQuery && (
            <>
              {/* Export Format Selection */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Export Format</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('CSV')}
                    disabled={isExporting}
                    className={`p-4 border-2 rounded-lg text-left transition-colors ${
                      selectedFormat === 'CSV'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">CSV</h4>
                        <p className="text-sm text-gray-600">Comma-separated values</p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedFormat('XLSX')}
                    disabled={isExporting}
                    className={`p-4 border-2 rounded-lg text-left transition-colors ${
                      selectedFormat === 'XLSX'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">Excel</h4>
                        <p className="text-sm text-gray-600">Microsoft Excel format</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Export Options */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Export Options</h3>
                <div className="space-y-4">
                  {/* Filename */}
                  <div>
                    <label htmlFor="filename" className="block text-sm font-medium text-gray-700 mb-1">
                      Filename (optional)
                    </label>
                    <Input
                      id="filename"
                      type="text"
                      value={filename}
                      onChange={(e) => setFilename(e.target.value)}
                      placeholder={`export_${new Date().toISOString().split('T')[0]}`}
                      disabled={isExporting}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      File extension will be added automatically
                    </p>
                  </div>

                  {/* Max Rows */}
                  <div>
                    <label htmlFor="maxRows" className="block text-sm font-medium text-gray-700 mb-1">
                      Maximum Rows
                    </label>
                    <Input
                      id="maxRows"
                      type="number"
                      value={maxRows}
                      onChange={(e) => setMaxRows(parseInt(e.target.value) || 10000)}
                      min={1}
                      max={100000}
                      disabled={isExporting}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Limit the number of rows to export (1-100,000)
                    </p>
                  </div>

                  {/* Include Headers */}
                  <div className="flex items-center">
                    <input
                      id="includeHeaders"
                      type="checkbox"
                      checked={includeHeaders}
                      onChange={(e) => setIncludeHeaders(e.target.checked)}
                      disabled={isExporting}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="includeHeaders" className="ml-2 block text-sm text-gray-700">
                      Include column headers
                    </label>
                  </div>

                  {/* Date Format */}
                  <div>
                    <label htmlFor="dateFormat" className="block text-sm font-medium text-gray-700 mb-1">
                      Date Format
                    </label>
                    <select
                      id="dateFormat"
                      value={dateFormat}
                      onChange={(e) => setDateFormat(e.target.value)}
                      disabled={isExporting}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="ISO">ISO 8601</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Export Progress */}
              {exportProgress.status !== 'idle' && (
                <div className="mb-6">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {exportProgress.status === 'complete' ? (
                        <div className="p-1 bg-green-100 rounded-full">
                          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : exportProgress.status === 'error' ? (
                        <div className="p-1 bg-red-100 rounded-full">
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                      ) : (
                        <LoadingSpinner size="sm" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {exportProgress.message}
                        </p>
                        {exportProgress.progress && (
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${exportProgress.progress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isExporting}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleExport}
                  disabled={!canExport}
                  loading={isExporting}
                >
                  Export {selectedFormat}
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};