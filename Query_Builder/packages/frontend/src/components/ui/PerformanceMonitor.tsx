import React, { useState, useEffect } from 'react';
import { usePerformanceMonitoring, useMemoryMonitoring } from '../../hooks/usePerformanceMonitoring';
import { getQueryCacheStats, optimizeQueryCache } from '../../lib/react-query';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';

export interface PerformanceMonitorProps {
  isVisible?: boolean;
  onToggle?: () => void;
  className?: string;
}

export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  isVisible = false,
  onToggle,
  className = '',
}) => {
  const {
    metrics,
    alerts,
    getPerformanceSummary,
    clearAlert,
    updateCacheMetrics,
  } = usePerformanceMonitoring();

  const memoryInfo = useMemoryMonitoring();
  const [cacheStats, setCacheStats] = useState(getQueryCacheStats());
  const performanceSummary = getPerformanceSummary();

  // Update cache stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setCacheStats(getQueryCacheStats());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleOptimizeCache = () => {
    const newStats = optimizeQueryCache();
    setCacheStats(newStats);
    updateCacheMetrics();
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'bg-green-100 text-green-800';
      case 'fair': return 'bg-yellow-100 text-yellow-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!isVisible) {
    return (
      <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
        <Button
          onClick={onToggle}
          size="sm"
          variant="outline"
          className="shadow-lg"
          title="Show Performance Monitor"
        >
          <span className="text-xs">Perf</span>
          <Badge 
            className={`ml-1 ${getStatusColor(performanceSummary.status)}`}
            size="sm"
          >
            {performanceSummary.score}
          </Badge>
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 w-96 max-h-96 overflow-y-auto ${className}`}>
      <Card className="shadow-xl">
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance Monitor</h3>
            <div className="flex items-center space-x-2">
              <Badge className={getStatusColor(performanceSummary.status)}>
                {performanceSummary.status.toUpperCase()} ({performanceSummary.score})
              </Badge>
              <Button
                onClick={onToggle}
                size="sm"
                variant="ghost"
                className="p-1"
                title="Hide Performance Monitor"
              >
                ×
              </Button>
            </div>
          </div>

          {/* Performance Alerts */}
          {alerts.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Alerts</h4>
              <div className="space-y-1 max-h-20 overflow-y-auto">
                {alerts.slice(-3).map((alert) => (
                  <div
                    key={alert.timestamp}
                    className={`text-xs p-2 rounded border ${getAlertColor(alert.type)}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate">{alert.message}</span>
                      <button
                        onClick={() => clearAlert(alert.timestamp)}
                        className="ml-1 text-gray-500 hover:text-gray-700"
                        title="Dismiss alert"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Query Performance */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Query Performance</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500">Total Queries:</span>
                <span className="ml-1 font-medium">{metrics.queryCount}</span>
              </div>
              <div>
                <span className="text-gray-500">Avg Time:</span>
                <span className="ml-1 font-medium">{metrics.averageQueryTime}ms</span>
              </div>
              <div>
                <span className="text-gray-500">Last Query:</span>
                <span className="ml-1 font-medium">
                  {metrics.queryExecutionTime ? `${metrics.queryExecutionTime}ms` : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Cache Hit Rate:</span>
                <span className="ml-1 font-medium">{(metrics.cacheHitRate * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Cache Statistics */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-700">Cache Statistics</h4>
              <Button
                onClick={handleOptimizeCache}
                size="sm"
                variant="outline"
                className="text-xs py-1 px-2"
              >
                Optimize
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500">Total Queries:</span>
                <span className="ml-1 font-medium">{cacheStats.totalQueries}</span>
              </div>
              <div>
                <span className="text-gray-500">Active:</span>
                <span className="ml-1 font-medium">{cacheStats.activeQueries}</span>
              </div>
              <div>
                <span className="text-gray-500">Cached:</span>
                <span className="ml-1 font-medium">{cacheStats.cachedQueries}</span>
              </div>
              <div>
                <span className="text-gray-500">Stale:</span>
                <span className="ml-1 font-medium">{cacheStats.staleQueries}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500">Memory Usage:</span>
                <span className="ml-1 font-medium">{formatBytes(cacheStats.memoryUsage)}</span>
              </div>
            </div>
          </div>

          {/* Memory Information */}
          {memoryInfo && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Memory Usage</h4>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Used:</span>
                  <span className="font-medium">{memoryInfo.usedJSHeapSize} MB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total:</span>
                  <span className="font-medium">{memoryInfo.totalJSHeapSize} MB</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Limit:</span>
                  <span className="font-medium">{memoryInfo.jsHeapSizeLimit} MB</span>
                </div>
                <div className="mt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Usage</span>
                    <span>{memoryInfo.usagePercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        memoryInfo.usagePercentage > 80 ? 'bg-red-500' :
                        memoryInfo.usagePercentage > 60 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(memoryInfo.usagePercentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Network Statistics */}
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Network</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-500">Requests:</span>
                <span className="ml-1 font-medium">{metrics.networkRequests}</span>
              </div>
              <div>
                <span className="text-gray-500">Failed:</span>
                <span className="ml-1 font-medium text-red-600">{metrics.failedRequests}</span>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {performanceSummary.recommendations.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h4>
              <div className="space-y-1">
                {performanceSummary.recommendations.slice(0, 2).map((rec, index) => (
                  <div key={index} className="text-xs text-gray-600 bg-blue-50 p-2 rounded">
                    {rec}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

/**
 * Performance monitoring provider component
 */
export const PerformanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showMonitor, setShowMonitor] = useState(false);

  // Show monitor in development or when explicitly enabled
  const shouldShowMonitor = process.env.NODE_ENV === 'development' || 
                           localStorage.getItem('enablePerformanceMonitor') === 'true';

  if (!shouldShowMonitor) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      <PerformanceMonitor
        isVisible={showMonitor}
        onToggle={() => setShowMonitor(!showMonitor)}
      />
    </>
  );
};