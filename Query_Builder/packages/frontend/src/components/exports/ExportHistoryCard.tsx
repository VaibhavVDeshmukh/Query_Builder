import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ExportHistoryItem, downloadExport, triggerFileDownload } from '../../api/export';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useNotifications } from '../../hooks/useNotifications';

interface ExportHistoryCardProps {
  exportItem: ExportHistoryItem;
  onDownload?: () => void;
  onDelete?: (exportId: string) => void;
  onRetry?: (exportId: string) => void;
  className?: string;
}

export const ExportHistoryCard: React.FC<ExportHistoryCardProps> = ({
  exportItem,
  onDownload,
  onDelete,
  onRetry,
  className = '',
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const { showSuccessNotification, showErrorNotification } = useNotifications();

  // Calculate expiration status
  const now = new Date();
  const expiresAt = new Date(exportItem.expiresAt);
  const isExpired = now > expiresAt;
  const timeUntilExpiration = expiresAt.getTime() - now.getTime();
  const hoursUntilExpiration = Math.floor(timeUntilExpiration / (1000 * 60 * 60));
  const minutesUntilExpiration = Math.floor((timeUntilExpiration % (1000 * 60 * 60)) / (1000 * 60));

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format number with commas
  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get expiration status
  const getExpirationStatus = () => {
    if (isExpired) {
      return {
        text: 'Expired',
        variant: 'error' as const,
        description: `Expired ${formatDate(exportItem.expiresAt)}`,
      };
    }

    if (hoursUntilExpiration < 1) {
      return {
        text: `${minutesUntilExpiration}m left`,
        variant: 'warning' as const,
        description: `Expires in ${minutesUntilExpiration} minute${minutesUntilExpiration !== 1 ? 's' : ''}`,
      };
    }

    if (hoursUntilExpiration < 24) {
      return {
        text: `${hoursUntilExpiration}h left`,
        variant: 'warning' as const,
        description: `Expires in ${hoursUntilExpiration} hour${hoursUntilExpiration !== 1 ? 's' : ''}`,
      };
    }

    const daysUntilExpiration = Math.floor(hoursUntilExpiration / 24);
    return {
      text: `${daysUntilExpiration}d left`,
      variant: 'success' as const,
      description: `Expires in ${daysUntilExpiration} day${daysUntilExpiration !== 1 ? 's' : ''}`,
    };
  };

  // Download mutation
  const downloadMutation = useMutation({
    mutationFn: async () => {
      if (!exportItem.downloadUrl) {
        throw new Error('Download URL not available');
      }
      
      setIsDownloading(true);
      
      // If we have a direct download URL, use it
      if (exportItem.downloadUrl.startsWith('http')) {
        window.open(exportItem.downloadUrl, '_blank');
        return;
      }
      
      // Otherwise, use the API to download
      const blob = await downloadExport(exportItem.id);
      const extension = exportItem.format === 'CSV' ? 'csv' : 'xlsx';
      const filename = exportItem.filename.endsWith(`.${extension}`) 
        ? exportItem.filename 
        : `${exportItem.filename}.${extension}`;
      
      triggerFileDownload(blob, filename);
    },
    onSuccess: () => {
      showSuccessNotification('Download started');
      onDownload?.();
    },
    onError: (error) => {
      showErrorNotification(
        error instanceof Error ? error.message : 'Download failed'
      );
    },
    onSettled: () => {
      setIsDownloading(false);
    },
  });

  const handleDownload = () => {
    if (isExpired) {
      showErrorNotification('This export has expired and is no longer available for download');
      return;
    }
    
    downloadMutation.mutate();
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(exportItem.id);
    }
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry(exportItem.id);
    }
  };

  const expirationStatus = getExpirationStatus();

  return (
    <Card className={`p-6 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {exportItem.filename}
            </h3>
            <Badge 
              variant={exportItem.format === 'CSV' ? 'info' : 'success'}
              size="sm"
            >
              {exportItem.format}
            </Badge>
            <Badge 
              variant={expirationStatus.variant}
              size="sm"
            >
              {expirationStatus.text}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>{formatFileSize(exportItem.fileSize)}</span>
            <span>•</span>
            <span>{formatNumber(exportItem.rowCount)} rows</span>
            <span>•</span>
            <span>Created {formatDate(exportItem.createdAt)}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 ml-4">
          {!isExpired && exportItem.downloadUrl && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleDownload}
              loading={isDownloading}
              className="whitespace-nowrap"
            >
              {isDownloading ? 'Downloading...' : 'Download'}
            </Button>
          )}
          
          {isExpired && onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="whitespace-nowrap"
            >
              Retry Export
            </Button>
          )}
          
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {/* Export Details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Format:</span>
            <div className="text-gray-600 mt-1">
              {exportItem.format === 'CSV' ? 'Comma-separated values' : 'Microsoft Excel'}
            </div>
          </div>
          
          <div>
            <span className="font-medium text-gray-700">File Size:</span>
            <div className="text-gray-600 mt-1">
              {formatFileSize(exportItem.fileSize)}
            </div>
          </div>
          
          <div>
            <span className="font-medium text-gray-700">Row Count:</span>
            <div className="text-gray-600 mt-1">
              {formatNumber(exportItem.rowCount)}
            </div>
          </div>
          
          <div>
            <span className="font-medium text-gray-700">Status:</span>
            <div className="text-gray-600 mt-1">
              {isExpired ? 'Expired' : 'Available'}
            </div>
          </div>
        </div>

        {/* Expiration Information */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <span>Created: {formatDate(exportItem.createdAt)}</span>
              <span>Expires: {formatDate(exportItem.expiresAt)}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              {!isExpired && (
                <span className="text-green-600">
                  {expirationStatus.description}
                </span>
              )}
              {isExpired && (
                <span className="text-red-600">
                  Export no longer available
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Download URL Status */}
        {!exportItem.downloadUrl && !isExpired && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex items-center">
              <svg className="w-4 h-4 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="text-sm text-yellow-800">
                Download link is being generated. Please check back in a few moments.
              </span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};