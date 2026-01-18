import React, { useState, useCallback, useEffect } from 'react';
import { QueryBuilderComponent } from '../components/query-builder';
import { QueryJSON, OrderByClause } from '../types/query';
import { executeQuery } from '../api/query';
import { exportCSV, exportExcel, downloadExport, triggerFileDownload } from '../api/export';
import { createSavedQuery, SavedQueryCreateRequest } from '../api/savedQueries';
import { SavedQueryDialog } from '../components/saved-queries';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ErrorDisplay } from '../components/ui/ErrorDisplay';
import { ResultsTable } from '../components/results';
import { useNotifications } from '../hooks/useNotifications';
import { useQueryContext, useNavigationContext, useAppContext } from '../contexts/AppContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDebouncedQuery, useOptimizedQueryCache } from '../hooks/useDebouncedQuery';
import { usePerformanceMonitoring, useRenderPerformance } from '../hooks/usePerformanceMonitoring';

export const QueryBuilderPage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(100);
  const [exportProgress, setExportProgress] = useState<{
    isExporting: boolean;
    format?: 'csv' | 'xlsx';
    progress?: number;
  }>({ isExporting: false });
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [loadedQueryName, setLoadedQueryName] = useState<string | null>(null);
  const [lastExecutedQuery, setLastExecutedQuery] = useState<QueryJSON | null>(null);
  const [queryResult, setQueryResult] = useState<any>(null);

  const queryClient = useQueryClient();
  const { showSuccessNotification, showErrorNotification } = useNotifications();
  
  const { currentQuery, setCurrentQuery, addToQueryHistory } = useQueryContext();
  const { setNavigationContext } = useNavigationContext();
  const { addRecentExport } = useAppContext();

  const {
    trackQueryExecution,
    trackNetworkRequest,
    trackUserInteraction,
  } = usePerformanceMonitoring();
  
  const renderStats = useRenderPerformance('QueryBuilderPage');

  // Debounced query validation for real-time feedback (client-side only)
  const {
    isDebouncing,
    localValidation,
    isValidating,
  } = useDebouncedQuery(currentQuery, {
    debounceMs: 300,
    enableServerValidation: false, // Disabled to prevent API calls
    enableLocalValidation: true,
  });

  const { cacheKey, isQueryCacheable } = useOptimizedQueryCache(currentQuery);

  const validation = localValidation || null;

  // Query execution mutation - only triggered manually
  const executeQueryMutation = useMutation({
    mutationFn: async (queryWithPagination: QueryJSON) => {
      const startTime = Date.now();
      try {
        // executeQuery now handles extracting the correct data structure
        const result = await executeQuery(queryWithPagination);
        const executionTime = Date.now() - startTime;
        
        console.log('Query result received:', result);
        console.log('Result has data:', !!result?.data);
        console.log('Result has columns:', !!result?.columns);
        
        trackQueryExecution(executionTime);
        trackNetworkRequest(true, false);
        
        return result;
      } catch (error) {
        const executionTime = Date.now() - startTime;
        trackQueryExecution(executionTime);
        trackNetworkRequest(false, false);
        console.error('Query execution error:', error);
        throw error;
      }
    },
    onSuccess: (result) => {
      console.log('Query executed successfully, setting result');
      setQueryResult(result);
      setLastExecutedQuery(currentQuery);
      
      // Cache the result
      if (isQueryCacheable && cacheKey) {
        const cacheKeyWithPagination = ['queryResult', cacheKey, currentPage, pageSize];
        queryClient.setQueryData(cacheKeyWithPagination, result);
      }
      
      showSuccessNotification(`Query executed successfully - ${result?.data?.length || 0} rows returned`);
    },
    onError: (error) => {
      console.error('Query execution failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Query execution failed';
      showErrorNotification(errorMessage);
      setQueryResult(null);
    },
  });

  // Export mutations
  const exportCSVMutation = useMutation({
    mutationFn: exportCSV,
    onMutate: () => {
      setExportProgress({ isExporting: true, format: 'csv', progress: 0 });
      trackUserInteraction();
    },
    onSuccess: async (response) => {
      setExportProgress(prev => ({ ...prev, progress: 50 }));
      try {
        const blob = await downloadExport(response.export.id);
        const filename = `query-results-${new Date().toISOString().split('T')[0]}.csv`;
        triggerFileDownload(blob, filename);
        setExportProgress(prev => ({ ...prev, progress: 100 }));
        
        trackNetworkRequest(true, false);
        showSuccessNotification('CSV export completed successfully');
        addRecentExport('csv-export-' + Date.now());
        
        setTimeout(() => {
          setExportProgress({ isExporting: false });
        }, 1000);
      } catch (error) {
        console.error('Download failed:', error);
        trackNetworkRequest(false, false);
        showErrorNotification('CSV download failed');
        setExportProgress({ isExporting: false });
      }
    },
    onError: (error) => {
      console.error('CSV export failed:', error);
      trackNetworkRequest(false, false);
      showErrorNotification('CSV export failed');
      setExportProgress({ isExporting: false });
    },
  });

  const exportExcelMutation = useMutation({
    mutationFn: exportExcel,
    onMutate: () => {
      setExportProgress({ isExporting: true, format: 'xlsx', progress: 0 });
      trackUserInteraction();
    },
    onSuccess: async (response) => {
      setExportProgress(prev => ({ ...prev, progress: 50 }));
      try {
        const blob = await downloadExport(response.export.id);
        const filename = `query-results-${new Date().toISOString().split('T')[0]}.xlsx`;
        triggerFileDownload(blob, filename);
        setExportProgress(prev => ({ ...prev, progress: 100 }));
        
        trackNetworkRequest(true, false);
        showSuccessNotification('Excel export completed successfully');
        addRecentExport('xlsx-export-' + Date.now());
        
        setTimeout(() => {
          setExportProgress({ isExporting: false });
        }, 1000);
      } catch (error) {
        console.error('Download failed:', error);
        trackNetworkRequest(false, false);
        showErrorNotification('Excel download failed');
        setExportProgress({ isExporting: false });
      }
    },
    onError: (error) => {
      console.error('Excel export failed:', error);
      trackNetworkRequest(false, false);
      showErrorNotification('Excel export failed');
      setExportProgress({ isExporting: false });
    },
  });

  // Save query mutation
  const saveQueryMutation = useMutation({
    mutationFn: createSavedQuery,
    onMutate: () => trackUserInteraction(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedQueries'] });
      showSuccessNotification('Query saved successfully');
      setIsSaveDialogOpen(false);
      trackNetworkRequest(true, false);
    },
    onError: (error) => {
      console.error('Failed to save query:', error);
      showErrorNotification('Failed to save query');
      trackNetworkRequest(false, false);
    },
  });

  // Load query from sessionStorage on mount
  useEffect(() => {
    setNavigationContext({ previousPage: 'query-builder' });
    
    const loadedQuery = sessionStorage.getItem('loadedQuery');
    const queryName = sessionStorage.getItem('loadedQueryName');
    
    if (loadedQuery) {
      try {
        const parsedQuery = JSON.parse(loadedQuery);
        setCurrentQuery(parsedQuery);
        setLoadedQueryName(queryName);
        
        sessionStorage.removeItem('loadedQuery');
        sessionStorage.removeItem('loadedQueryName');
        
        if (queryName) {
          showSuccessNotification(`Loaded query: ${queryName}`);
        }
        
        trackUserInteraction();
      } catch (error) {
        console.error('Failed to load query from sessionStorage:', error);
        showErrorNotification('Failed to load saved query');
      }
    }
  }, []);

  const handleQueryChange = useCallback((query: QueryJSON) => {
    setCurrentQuery(query);
    trackUserInteraction();
    
    if (query.from) {
      addToQueryHistory(query);
    }
    
    // Reset pagination when query changes
    setCurrentPage(0);
  }, [setCurrentQuery, trackUserInteraction, addToQueryHistory]);

  // Execute query manually when button is clicked
  const handleExecuteQuery = useCallback(async () => {
    if (!currentQuery || !currentQuery.from) return;
    
    trackUserInteraction();
    
    const queryWithPagination: QueryJSON = {
      ...currentQuery,
      limit: pageSize,
      offset: currentPage * pageSize,
    };
    
    try {
      await executeQueryMutation.mutateAsync(queryWithPagination);
    } catch (error) {
      console.error('Query execution failed:', error);
    }
  }, [currentQuery, currentPage, pageSize, executeQueryMutation, trackUserInteraction]);

  // Handle sorting - re-execute query with new sort
  const handleSort = useCallback(async (orderBy: OrderByClause[]) => {
    if (!currentQuery) return;
    
    trackUserInteraction();
    
    const updatedQuery: QueryJSON = {
      ...currentQuery,
      orderBy: orderBy.length > 0 ? orderBy : undefined,
    };
    
    setCurrentQuery(updatedQuery);
    setCurrentPage(0);
    
    // Execute the sorted query
    const queryWithPagination: QueryJSON = {
      ...updatedQuery,
      limit: pageSize,
      offset: 0,
    };
    
    try {
      await executeQueryMutation.mutateAsync(queryWithPagination);
    } catch (error) {
      console.error('Sort execution failed:', error);
    }
  }, [currentQuery, pageSize, executeQueryMutation, setCurrentQuery, trackUserInteraction]);

  // Handle export
  const handleExport = useCallback(async (format: 'csv' | 'xlsx') => {
    if (!currentQuery) return;
    
    trackUserInteraction();
    
    try {
      const exportRequest = {
        queryJson: currentQuery,
        filename: `query-results-${new Date().toISOString().split('T')[0]}`,
        options: {
          includeHeaders: true,
          maxRows: 10000,
        },
      };

      if (format === 'csv') {
        await exportCSVMutation.mutateAsync(exportRequest);
      } else {
        await exportExcelMutation.mutateAsync(exportRequest);
      }
    } catch (error) {
      console.error(`${format.toUpperCase()} export failed:`, error);
    }
  }, [currentQuery, exportCSVMutation, exportExcelMutation, trackUserInteraction]);

  // Handle page change - re-execute query for new page
  const handlePageChange = useCallback(async (newPage: number) => {
    if (!lastExecutedQuery) return;
    
    trackUserInteraction();
    setCurrentPage(newPage);
    
    const queryWithPagination: QueryJSON = {
      ...lastExecutedQuery,
      limit: pageSize,
      offset: newPage * pageSize,
    };
    
    try {
      await executeQueryMutation.mutateAsync(queryWithPagination);
    } catch (error) {
      console.error('Page change failed:', error);
    }
  }, [lastExecutedQuery, pageSize, executeQueryMutation, trackUserInteraction]);

  // Save query handlers
  const handleSaveQuery = useCallback(() => {
    if (!currentQuery || !currentQuery.from) {
      showErrorNotification('No query to save', 'Please build a query first');
      return;
    }
    trackUserInteraction();
    setIsSaveDialogOpen(true);
  }, [currentQuery, showErrorNotification, trackUserInteraction]);

  const handleSaveQuerySubmit = useCallback(async (data: SavedQueryCreateRequest | any) => {
    await saveQueryMutation.mutateAsync(data);
  }, [saveQueryMutation]);

  const isQueryLoading = executeQueryMutation.isPending;
  const queryError = executeQueryMutation.error;

  const canExecuteQuery = currentQuery && currentQuery.from && 
                       validation?.isValid && 
                       !isQueryLoading;

  const showPerformanceInfo = process.env.NODE_ENV === 'development';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Query Builder</h1>
              <p className="mt-2 text-gray-600 text-sm sm:text-base">
                Build and execute database queries using our visual interface
              </p>
              {loadedQueryName && (
                <div className="mt-2 flex items-center text-sm text-blue-600">
                  <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="truncate">Loaded query: {loadedQueryName}</span>
                </div>
              )}
              {showPerformanceInfo && (
                <div className="mt-2 text-xs text-gray-500">
                  Renders: {renderStats.count} | Avg: {renderStats.averageTime}ms | Last: {renderStats.lastRenderTime}ms
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Query Builder */}
        <div className="mb-6 sm:mb-8">
          <QueryBuilderComponent
            onQueryChange={handleQueryChange}
            className="space-y-4 sm:space-y-6"
          />
        </div>

        {/* Query Validation */}
        {(validation || isDebouncing || isValidating) && currentQuery && (
          <div className="mb-6 sm:mb-8">
            <Card className="p-4 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Query Validation
                {(isDebouncing || isValidating) && (
                  <span className="ml-2 text-sm text-gray-500">
                    {isDebouncing ? '(updating...)' : '(validating...)'}
                  </span>
                )}
              </h3>
              
              {validation && (
                <>
                  <div className="flex items-center mb-4">
                    <div className={`w-3 h-3 rounded-full mr-2 flex-shrink-0 ${validation.isValid ? 'bg-green-500' : 'bg-red-500'}`} aria-hidden="true"></div>
                    <span className={`font-medium ${validation.isValid ? 'text-green-700' : 'text-red-700'}`}>
                      {validation.isValid ? 'Query is valid' : 'Query has errors'}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">(local validation)</span>
                  </div>

                  {validation.errors && validation.errors.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-red-700 mb-2">Errors:</h4>
                      <ul className="list-disc list-inside space-y-1" role="list">
                        {validation.errors.map((error, index) => (
                          <li key={index} className="text-sm text-red-600">{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </Card>
          </div>
        )}

        {/* Execute Button */}
        {currentQuery && currentQuery.from && (
          <div className="mb-6 sm:mb-8">
            <Card className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-medium text-gray-900">Execute Query</h3>
                  <div className="text-sm text-gray-600 mt-1 space-y-1">
                    <p>Ready to execute query on table: <span className="font-medium break-all">{currentQuery.from}</span></p>
                    {validation && (
                      <p className={validation.isValid ? 'text-green-600' : 'text-red-600'}>
                        Status: {validation.isValid ? 'Valid and ready to execute' : 'Has validation errors'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Button
                    onClick={handleSaveQuery}
                    disabled={!currentQuery || !currentQuery.from}
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    Save Query
                  </Button>
                  <Button
                    onClick={handleExecuteQuery}
                    disabled={!canExecuteQuery}
                    loading={isQueryLoading}
                    size="lg"
                    variant={validation?.isValid ? 'primary' : 'outline'}
                    className="w-full sm:w-auto"
                  >
                    {isQueryLoading ? 'Executing...' : 'Execute Query'}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Query Error */}
        {queryError && (
          <div className="mb-8">
            <ErrorDisplay
              title="Query Execution Failed"
              message={
                queryError instanceof Error 
                  ? queryError.message 
                  : typeof queryError === 'object' && queryError !== null && 'error' in queryError
                    ? (queryError as any).error?.message || 'Unknown error occurred'
                    : 'Unknown error occurred'
              }
              onDismiss={() => executeQueryMutation.reset()}
            />
          </div>
        )}

        {/* Query Results */}
        {queryResult ? (
          <div className="mb-8">
            {/* Debug info in development */}
            {showPerformanceInfo && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
                <div className="text-xs font-mono">
                  <div className="font-bold mb-2">Query Result Debug Info:</div>
                  <div>- Result exists: {!!queryResult ? 'Yes' : 'No'}</div>
                  <div>- Result type: {typeof queryResult}</div>
                  <div>- Has data: {!!queryResult?.data ? 'Yes' : 'No'}</div>
                  <div>- Data length: {queryResult?.data?.length || 0}</div>
                  <div>- Has columns: {!!queryResult?.columns ? 'Yes' : 'No'}</div>
                  <div>- Columns length: {queryResult?.columns?.length || 0}</div>
                  <div>- Has pagination: {!!queryResult?.pagination ? 'Yes' : 'No'}</div>
                  <div>- Total count: {queryResult?.totalCount || queryResult?.pagination?.totalRows || 0}</div>
                  <div className="mt-2">
                    <div>Result keys: {Object.keys(queryResult || {}).join(', ')}</div>
                  </div>
                </div>
              </div>
            )}
            
            <ResultsTable
              data={queryResult}
              loading={isQueryLoading}
              onSort={handleSort}
              onExport={handleExport}
              currentSort={lastExecutedQuery?.orderBy}
              exportLoading={exportProgress.isExporting}
              className="shadow-lg"
            />
            
            {/* Pagination Controls */}
            {(queryResult.totalCount || queryResult.pagination?.totalRows || 0) > pageSize && (
              <Card className="mt-4 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing {currentPage * pageSize + 1} to {Math.min((currentPage + 1) * pageSize, queryResult.totalCount || queryResult.pagination?.totalRows || 0)} of {(queryResult.totalCount || queryResult.pagination?.totalRows || 0).toLocaleString()} results
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 0 || isQueryLoading}
                    >
                      Previous
                    </Button>
                    
                    <span className="text-sm text-gray-600">
                      Page {currentPage + 1} of {Math.ceil((queryResult.totalCount || queryResult.pagination?.totalRows || 0) / pageSize)}
                    </span>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={
                        (currentPage + 1) * pageSize >= (queryResult.totalCount || queryResult.pagination?.totalRows || 0) || 
                        isQueryLoading
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
                
                {(queryResult.executionTime || queryResult.metadata?.executionTime) && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500 text-right">
                      Execution time: {queryResult.executionTime || queryResult.metadata?.executionTime}ms
                    </div>
                  </div>
                )}
              </Card>
            )}
          </div>
        ) : (
          !isQueryLoading && lastExecutedQuery && (
            <div className="mb-8">
              <Card className="p-8 text-center">
                <div className="text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg font-medium text-gray-700">No Results</p>
                  <p className="mt-2 text-sm text-gray-500">Query executed but returned no data</p>
                  {showPerformanceInfo && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
                      <div className="text-xs font-mono text-left">
                        <div className="font-bold mb-2">Debug: Result is undefined/null</div>
                        <div>- queryResult value: {String(queryResult)}</div>
                        <div>- lastExecutedQuery exists: {!!lastExecutedQuery ? 'Yes' : 'No'}</div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )
        )}

        {/* Loading State */}
        {isQueryLoading && (
          <div className="mb-8">
            <Card className="p-8">
              <div className="flex items-center justify-center">
                <LoadingSpinner size="lg" className="mr-3" />
                <div className="text-center">
                  <div className="text-gray-600 font-medium">Executing query...</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Processing your request
                  </div>
                </div>
              </div>
              
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full animate-pulse" 
                  style={{ width: '60%' }}
                ></div>
              </div>
              
              {currentQuery && (
                <div className="mt-4 text-center text-xs text-gray-500">
                  <div>Table: {currentQuery.from}</div>
                  {currentQuery.select && (
                    <div>Columns: {currentQuery.select.length}</div>
                  )}
                  {currentQuery.where && (
                    <div>Filters: {currentQuery.where.length}</div>
                  )}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Export Progress */}
        {exportProgress.isExporting && (
          <div className="mb-8">
            <Card className="p-6">
              <div className="flex items-center justify-center">
                <LoadingSpinner size="md" className="mr-3" />
                <div className="text-center">
                  <div className="text-gray-600 font-medium">
                    Generating {exportProgress.format?.toUpperCase()} export...
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {exportProgress.progress !== undefined && exportProgress.progress < 100
                      ? `Progress: ${exportProgress.progress}%`
                      : 'Preparing download...'
                    }
                  </div>
                </div>
              </div>
              
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${exportProgress.progress || 0}%` }}
                ></div>
              </div>
            </Card>
          </div>
        )}
        
        {/* Save Query Dialog */}
        <SavedQueryDialog
          isOpen={isSaveDialogOpen}
          onClose={() => setIsSaveDialogOpen(false)}
          onSave={handleSaveQuerySubmit}
          queryJson={currentQuery || undefined}
          mode="create"
          loading={saveQueryMutation.isPending}
        />
      </div>
    </div>
  );
};