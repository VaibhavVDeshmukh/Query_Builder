import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getExportHistory, getExportStats } from '../api/export';
import { ExportHistoryCard } from '../components/exports/ExportHistoryCard';
import { ExportDialog } from '../components/exports/ExportDialog';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ErrorDisplay } from '../components/ui/ErrorDisplay';
import { Badge } from '../components/ui/Badge';
import { useNavigationContext } from '../contexts/AppContext';

export const ExportsPage: React.FC = () => {
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const { setNavigationContext } = useNavigationContext();

  // Set navigation context on mount
  React.useEffect(() => {
    setNavigationContext({ previousPage: 'exports' });
  }, [setNavigationContext]);

  // Fetch export history
  const {
    data: exportHistory,
    isLoading: isLoadingHistory,
    error: historyError,
    refetch: refetchHistory,
  } = useQuery({
    queryKey: ['exportHistory'],
    queryFn: () => getExportHistory(50),
    staleTime: 30 * 1000, // 30 seconds
  });

  // Fetch export statistics
  const {
    data: exportStats,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: ['exportStats'],
    queryFn: () => getExportStats(),
    staleTime: 60 * 1000, // 1 minute
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Data Exports</h1>
              <p className="mt-2 text-gray-600">
                Export query results and manage your download history
              </p>
            </div>
            <Button
              onClick={() => setIsExportDialogOpen(true)}
              size="lg"
            >
              New Export
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {isLoadingStats ? (
            <div className="col-span-full flex items-center justify-center py-8">
              <LoadingSpinner size="md" />
              <span className="ml-3 text-gray-600">Loading statistics...</span>
            </div>
          ) : statsError ? (
            <div className="col-span-full">
              <ErrorDisplay
                title="Failed to Load Statistics"
                message="Unable to load export statistics"
                onRetry={() => window.location.reload()}
              />
            </div>
          ) : exportStats ? (
            <>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">Total Exports</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatNumber(exportStats.totalExports)}
                      </p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">Total Rows</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatNumber(exportStats.totalRows)}
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">Total Size</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatFileSize(exportStats.totalSize)}
                      </p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                      </svg>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">Average Size</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatFileSize(exportStats.averageSize)}
                      </p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>

        {/* Format Distribution */}
        {exportStats && (
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Export Format Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      CSV
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {formatNumber(exportStats.csvExports)} exports
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Excel
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {formatNumber(exportStats.xlsxExports)} exports
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Export History */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Export History</CardTitle>
                <Button
                  variant="outline"
                  onClick={() => refetchHistory()}
                  disabled={isLoadingHistory}
                  size="sm"
                >
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingHistory ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner size="md" />
                  <span className="ml-3 text-gray-600">Loading export history...</span>
                </div>
              ) : historyError ? (
                <ErrorDisplay
                  title="Failed to Load Export History"
                  message={historyError instanceof Error ? historyError.message : 'Unknown error occurred'}
                  onRetry={() => refetchHistory()}
                />
              ) : !exportHistory || exportHistory.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-4">
                    <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No exports yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Start by creating your first data export from a query result.
                  </p>
                  <Button
                    onClick={() => setIsExportDialogOpen(true)}
                    size="lg"
                  >
                    Create Export
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {exportHistory.map((exportItem) => (
                    <ExportHistoryCard
                      key={exportItem.id}
                      exportItem={exportItem}
                      onDownload={() => {
                        // Download will be handled by the ExportHistoryCard component
                      }}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Export Dialog */}
        <ExportDialog
          isOpen={isExportDialogOpen}
          onClose={() => setIsExportDialogOpen(false)}
          onExportComplete={() => {
            refetchHistory();
            setIsExportDialogOpen(false);
          }}
        />
      </div>
    </div>
  );
};