import React, { useState, useEffect } from 'react';
import { useAnalytics } from '../../hooks/useAnalytics';
import { usePerformanceMonitoring, useMemoryMonitoring } from '../../hooks/usePerformanceMonitoring';
import { getApiPerformanceStats } from '../../api/client';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';

export interface PerformanceDashboardProps {
  className?: string;
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({
  className = '',
}) => {
  const { analytics, getAnalyticsSummary, exportAnalytics, clearAnalytics } = useAnalytics();
  const { metrics, alerts, getPerformanceSummary } = usePerformanceMonitoring();
  const memoryInfo = useMemoryMonitoring();
  const [apiStats, setApiStats] = useState(getApiPerformanceStats());

  const analyticsSummary = getAnalyticsSummary();
  const performanceSummary = getPerformanceSummary();

  // Update API stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setApiStats(getApiPerformanceStats());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const formatDuration = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-100';
      case 'fair': return 'text-yellow-600 bg-yellow-100';
      case 'poor': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getMetricColor = (value: number, thresholds: { good: number; fair: number }) => {
    if (value <= thresholds.good) return 'text-green-600';
    if (value <= thresholds.fair) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Dashboard</h2>
          <p className="text-gray-600">Monitor application performance and user analytics</p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge className={getStatusColor(performanceSummary.status)}>
            Performance: {performanceSummary.status.toUpperCase()} ({performanceSummary.score})
          </Badge>
          <Button onClick={exportAnalytics} variant="outline" size="sm">
            Export Data
          </Button>
          <Button onClick={clearAnalytics} variant="outline" size="sm">
            Clear Analytics
          </Button>
        </div>
      </div>

      {/* Performance Alerts */}
      {alerts.length > 0 && (
        <Card className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Performance Alerts</h3>
          <div className="space-y-2">
            {alerts.slice(-5).map((alert, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  alert.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
                  alert.type === 'warning' ? 'bg-yellow-50 border-yellow-200 text-yellow-800' :
                  'bg-blue-50 border-blue-200 text-blue-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{alert.message}</span>
                  <span className="text-sm opacity-75">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Session Info */}
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Session</h3>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-gray-900">
              {formatDuration(analytics.sessionDuration)}
            </div>
            <div className="text-sm text-gray-600">
              {analyticsSummary.sessionInfo.eventsPerHour} events/hour
            </div>
            <div className="text-xs text-gray-500">
              Started: {new Date(analytics.sessionStartTime).toLocaleTimeString()}
            </div>
          </div>
        </Card>

        {/* Query Performance */}
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Query Performance</h3>
          <div className="space-y-2">
            <div className={`text-2xl font-bold ${getMetricColor(metrics.averageQueryTime, { good: 1000, fair: 3000 })}`}>
              {metrics.averageQueryTime}ms
            </div>
            <div className="text-sm text-gray-600">
              {analytics.queryExecutions} queries executed
            </div>
            <div className="text-xs text-gray-500">
              Complexity: {analytics.averageQueryComplexity}/10
            </div>
          </div>
        </Card>

        {/* Cache Performance */}
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Cache Performance</h3>
          <div className="space-y-2">
            <div className={`text-2xl font-bold ${getMetricColor(100 - (analytics.cacheHitRate * 100), { good: 20, fair: 40 })}`}>
              {Math.round(analytics.cacheHitRate * 100)}%
            </div>
            <div className="text-sm text-gray-600">
              {apiStats.cacheSize} cached entries
            </div>
            <div className="text-xs text-gray-500">
              Hit rate: {Math.round(apiStats.cacheHitRate)}%
            </div>
          </div>
        </Card>

        {/* Error Rate */}
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Error Rate</h3>
          <div className="space-y-2">
            <div className={`text-2xl font-bold ${getMetricColor(analytics.errorRate * 100, { good: 1, fair: 5 })}`}>
              {Math.round(analytics.errorRate * 100)}%
            </div>
            <div className="text-sm text-gray-600">
              {analytics.errors.length} total errors
            </div>
            <div className="text-xs text-gray-500">
              Network: {Math.round(apiStats.successRate)}% success
            </div>
          </div>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage Analytics */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Analytics</h3>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Activity Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Queries Built:</span>
                  <span className="ml-2 font-medium">{analytics.queryBuilds}</span>
                </div>
                <div>
                  <span className="text-gray-500">Queries Executed:</span>
                  <span className="ml-2 font-medium">{analytics.queryExecutions}</span>
                </div>
                <div>
                  <span className="text-gray-500">Saved Queries:</span>
                  <span className="ml-2 font-medium">{analytics.savedQueries}</span>
                </div>
                <div>
                  <span className="text-gray-500">Exports:</span>
                  <span className="ml-2 font-medium">{analytics.exports}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Most Used</h4>
              <div className="space-y-2 text-sm">
                {analyticsSummary.usage.mostUsedTable && (
                  <div>
                    <span className="text-gray-500">Table:</span>
                    <span className="ml-2 font-medium">{analyticsSummary.usage.mostUsedTable.key}</span>
                    <span className="ml-1 text-gray-400">({analyticsSummary.usage.mostUsedTable.count})</span>
                  </div>
                )}
                {analyticsSummary.usage.topFeature && (
                  <div>
                    <span className="text-gray-500">Feature:</span>
                    <span className="ml-2 font-medium">{analyticsSummary.usage.topFeature.key}</span>
                    <span className="ml-1 text-gray-400">({analyticsSummary.usage.topFeature.count})</span>
                  </div>
                )}
                {analyticsSummary.usage.peakHour && (
                  <div>
                    <span className="text-gray-500">Peak Hour:</span>
                    <span className="ml-2 font-medium">{analyticsSummary.usage.peakHour.key}:00</span>
                    <span className="ml-1 text-gray-400">({analyticsSummary.usage.peakHour.count} events)</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Data Processing</h4>
              <div className="text-sm">
                <span className="text-gray-500">Total Data Processed:</span>
                <span className="ml-2 font-medium">{analyticsSummary.productivity.dataProcessed}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* System Performance */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Performance</h3>
          <div className="space-y-4">
            {/* Memory Usage */}
            {memoryInfo && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Memory Usage</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Used:</span>
                    <span className="font-medium">{memoryInfo.usedJSHeapSize} MB</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total:</span>
                    <span className="font-medium">{memoryInfo.totalJSHeapSize} MB</span>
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
                  <div className="text-xs text-gray-500 text-center">
                    {memoryInfo.usagePercentage}% of {memoryInfo.jsHeapSizeLimit} MB limit
                  </div>
                </div>
              </div>
            )}

            {/* Network Performance */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Network Performance</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Requests:</span>
                  <span className="ml-2 font-medium">{apiStats.requestCount}</span>
                </div>
                <div>
                  <span className="text-gray-500">Failures:</span>
                  <span className="ml-2 font-medium text-red-600">{apiStats.failureCount}</span>
                </div>
                <div>
                  <span className="text-gray-500">Success Rate:</span>
                  <span className="ml-2 font-medium">{Math.round(apiStats.successRate)}%</span>
                </div>
                <div>
                  <span className="text-gray-500">Cache Hits:</span>
                  <span className="ml-2 font-medium">{apiStats.cacheHitCount}</span>
                </div>
              </div>
            </div>

            {/* Render Performance */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Render Performance</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Renders:</span>
                  <span className="ml-2 font-medium">{metrics.renderCount}</span>
                </div>
                <div>
                  <span className="text-gray-500">Cache Entries:</span>
                  <span className="ml-2 font-medium">{metrics.activeCacheEntries}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Errors */}
      {analytics.errors.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Errors</h3>
          <div className="space-y-3">
            {analytics.errors.slice(-5).map((error, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  error.severity === 'critical' ? 'bg-red-50 border-red-200' :
                  error.severity === 'high' ? 'bg-orange-50 border-orange-200' :
                  error.severity === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <Badge
                        className={
                          error.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          error.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          error.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }
                        size="sm"
                      >
                        {error.type}
                      </Badge>
                      <Badge
                        className="bg-gray-100 text-gray-600"
                        size="sm"
                      >
                        {error.severity}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-900 truncate">{error.message}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(error.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Performance Recommendations */}
      {performanceSummary.recommendations.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Recommendations</h3>
          <div className="space-y-3">
            {performanceSummary.recommendations.map((recommendation, index) => (
              <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">{recommendation}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};