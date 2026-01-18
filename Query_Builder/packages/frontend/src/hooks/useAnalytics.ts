import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QueryJSON } from '../types/query';

export interface UserAnalytics {
  // Session analytics
  sessionId: string;
  sessionStartTime: number;
  sessionDuration: number;
  
  // User behavior
  pageViews: Record<string, number>;
  queryBuilds: number;
  queryExecutions: number;
  savedQueries: number;
  exports: number;
  
  // Query patterns
  mostUsedTables: Record<string, number>;
  mostUsedColumns: Record<string, number>;
  averageQueryComplexity: number;
  
  // Performance metrics
  averageQueryTime: number;
  totalDataProcessed: number; // in MB
  cacheHitRate: number;
  
  // Error tracking
  errors: AnalyticsError[];
  errorRate: number;
  
  // Feature usage
  featureUsage: Record<string, number>;
  
  // Time-based patterns
  hourlyActivity: Record<number, number>; // 0-23 hours
  dailyActivity: Record<string, number>; // day of week
}

export interface AnalyticsError {
  timestamp: number;
  type: 'query_error' | 'network_error' | 'validation_error' | 'export_error' | 'ui_error';
  message: string;
  context?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved?: boolean;
}

export interface AnalyticsEvent {
  type: string;
  timestamp: number;
  data?: Record<string, any>;
  userId?: string;
  sessionId: string;
}

/**
 * Hook for comprehensive user analytics and usage tracking
 */
export const useAnalytics = () => {
  const queryClient = useQueryClient();
  const [analytics, setAnalytics] = useState<UserAnalytics>(() => {
    // Initialize with session data
    const sessionId = generateSessionId();
    const now = Date.now();
    
    return {
      sessionId,
      sessionStartTime: now,
      sessionDuration: 0,
      pageViews: {},
      queryBuilds: 0,
      queryExecutions: 0,
      savedQueries: 0,
      exports: 0,
      mostUsedTables: {},
      mostUsedColumns: {},
      averageQueryComplexity: 0,
      averageQueryTime: 0,
      totalDataProcessed: 0,
      cacheHitRate: 0,
      errors: [],
      errorRate: 0,
      featureUsage: {},
      hourlyActivity: {},
      dailyActivity: {},
    };
  });

  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const queryComplexityScores = useRef<number[]>([]);
  const queryTimes = useRef<number[]>([]);
  const totalEvents = useRef(0);
  const errorCount = useRef(0);

  // Update session duration periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setAnalytics(prev => ({
        ...prev,
        sessionDuration: Date.now() - prev.sessionStartTime,
      }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Track page views
  const trackPageView = useCallback((page: string) => {
    const now = Date.now();
    const hour = new Date(now).getHours();
    const day = new Date(now).toLocaleDateString('en-US', { weekday: 'long' });

    setAnalytics(prev => ({
      ...prev,
      pageViews: {
        ...prev.pageViews,
        [page]: (prev.pageViews[page] || 0) + 1,
      },
      hourlyActivity: {
        ...prev.hourlyActivity,
        [hour]: (prev.hourlyActivity[hour] || 0) + 1,
      },
      dailyActivity: {
        ...prev.dailyActivity,
        [day]: (prev.dailyActivity[day] || 0) + 1,
      },
    }));

    trackEvent('page_view', { page });
  }, []);

  // Track query building
  const trackQueryBuild = useCallback((query: QueryJSON) => {
    setAnalytics(prev => {
      const newMostUsedTables = { ...prev.mostUsedTables };
      const newMostUsedColumns = { ...prev.mostUsedColumns };

      // Track table usage
      if (query.from) {
        newMostUsedTables[query.from] = (newMostUsedTables[query.from] || 0) + 1;
      }

      // Track column usage
      if (query.select) {
        query.select.forEach(select => {
          if (select.column !== '*') {
            const key = `${query.from}.${select.column}`;
            newMostUsedColumns[key] = (newMostUsedColumns[key] || 0) + 1;
          }
        });
      }

      return {
        ...prev,
        queryBuilds: prev.queryBuilds + 1,
        mostUsedTables: newMostUsedTables,
        mostUsedColumns: newMostUsedColumns,
      };
    });

    trackEvent('query_build', {
      table: query.from,
      selectCount: query.select?.length || 0,
      whereCount: query.where?.length || 0,
      joinCount: query.joins?.length || 0,
      hasGroupBy: !!query.groupBy?.length,
      hasOrderBy: !!query.orderBy?.length,
    });
  }, []);

  // Track query execution
  const trackQueryExecution = useCallback((
    query: QueryJSON,
    executionTime: number,
    resultCount: number,
    complexity?: number
  ) => {
    queryTimes.current.push(executionTime);
    if (complexity !== undefined) {
      queryComplexityScores.current.push(complexity);
    }

    // Keep only last 100 measurements
    if (queryTimes.current.length > 100) {
      queryTimes.current = queryTimes.current.slice(-100);
    }
    if (queryComplexityScores.current.length > 100) {
      queryComplexityScores.current = queryComplexityScores.current.slice(-100);
    }

    const avgQueryTime = queryTimes.current.reduce((a, b) => a + b, 0) / queryTimes.current.length;
    const avgComplexity = queryComplexityScores.current.length > 0
      ? queryComplexityScores.current.reduce((a, b) => a + b, 0) / queryComplexityScores.current.length
      : 0;

    // Estimate data processed (rough calculation)
    const estimatedDataSize = resultCount * 0.001; // Assume ~1KB per row

    setAnalytics(prev => ({
      ...prev,
      queryExecutions: prev.queryExecutions + 1,
      averageQueryTime: Math.round(avgQueryTime),
      averageQueryComplexity: Math.round(avgComplexity * 10) / 10,
      totalDataProcessed: prev.totalDataProcessed + estimatedDataSize,
    }));

    trackEvent('query_execution', {
      table: query.from,
      executionTime,
      resultCount,
      complexity,
      dataSize: estimatedDataSize,
    });
  }, []);

  // Track feature usage
  const trackFeatureUsage = useCallback((feature: string, metadata?: Record<string, any>) => {
    setAnalytics(prev => ({
      ...prev,
      featureUsage: {
        ...prev.featureUsage,
        [feature]: (prev.featureUsage[feature] || 0) + 1,
      },
    }));

    trackEvent('feature_usage', { feature, ...metadata });
  }, []);

  // Track exports
  const trackExport = useCallback((format: string, rowCount: number, fileSize?: number) => {
    setAnalytics(prev => ({
      ...prev,
      exports: prev.exports + 1,
    }));

    trackEvent('export', { format, rowCount, fileSize });
    trackFeatureUsage('export', { format, rowCount });
  }, [trackFeatureUsage]);

  // Track saved queries
  const trackSavedQuery = useCallback((action: 'create' | 'update' | 'delete' | 'load') => {
    if (action === 'create') {
      setAnalytics(prev => ({
        ...prev,
        savedQueries: prev.savedQueries + 1,
      }));
    }

    trackEvent('saved_query', { action });
    trackFeatureUsage('saved_queries', { action });
  }, [trackFeatureUsage]);

  // Track errors
  const trackError = useCallback((
    type: AnalyticsError['type'],
    message: string,
    severity: AnalyticsError['severity'] = 'medium',
    context?: Record<string, any>
  ) => {
    const error: AnalyticsError = {
      timestamp: Date.now(),
      type,
      message,
      severity,
      context,
      resolved: false,
    };

    errorCount.current += 1;
    totalEvents.current += 1;

    setAnalytics(prev => ({
      ...prev,
      errors: [...prev.errors.slice(-49), error], // Keep last 50 errors
      errorRate: errorCount.current / totalEvents.current,
    }));

    trackEvent('error', { type, message, severity, context });
  }, []);

  // Track cache performance
  const trackCachePerformance = useCallback(() => {
    const cache = queryClient.getQueryCache();
    const queries = cache.getAll();
    const totalQueries = queries.length;
    const cachedQueries = queries.filter(q => q.state.data !== undefined).length;
    const hitRate = totalQueries > 0 ? cachedQueries / totalQueries : 0;

    setAnalytics(prev => ({
      ...prev,
      cacheHitRate: Math.round(hitRate * 100) / 100,
    }));

    trackEvent('cache_performance', { totalQueries, cachedQueries, hitRate });
  }, [queryClient]);

  // Generic event tracking
  const trackEvent = useCallback((type: string, data?: Record<string, any>) => {
    const event: AnalyticsEvent = {
      type,
      timestamp: Date.now(),
      data,
      sessionId: analytics.sessionId,
    };

    setEvents(prev => [...prev.slice(-999), event]); // Keep last 1000 events
    totalEvents.current += 1;

    // In a real application, you would send this to an analytics service
    if (process.env.NODE_ENV === 'development') {
      console.log('Analytics Event:', event);
    }
  }, [analytics.sessionId]);

  // Get analytics summary
  const getAnalyticsSummary = useCallback(() => {
    const now = Date.now();
    const sessionHours = (now - analytics.sessionStartTime) / (1000 * 60 * 60);
    
    return {
      sessionInfo: {
        duration: analytics.sessionDuration,
        durationHours: Math.round(sessionHours * 100) / 100,
        eventsPerHour: sessionHours > 0 ? Math.round(totalEvents.current / sessionHours) : 0,
      },
      productivity: {
        queriesPerHour: sessionHours > 0 ? Math.round(analytics.queryExecutions / sessionHours) : 0,
        avgQueryTime: analytics.averageQueryTime,
        avgComplexity: analytics.averageQueryComplexity,
        dataProcessed: `${Math.round(analytics.totalDataProcessed * 100) / 100} MB`,
      },
      usage: {
        mostUsedTable: getMostUsed(analytics.mostUsedTables),
        mostUsedColumn: getMostUsed(analytics.mostUsedColumns),
        topFeature: getMostUsed(analytics.featureUsage),
        peakHour: getMostUsed(analytics.hourlyActivity),
      },
      quality: {
        errorRate: `${Math.round(analytics.errorRate * 100)}%`,
        cacheHitRate: `${Math.round(analytics.cacheHitRate * 100)}%`,
        recentErrors: analytics.errors.slice(-5),
      },
    };
  }, [analytics]);

  // Export analytics data
  const exportAnalytics = useCallback(() => {
    const data = {
      analytics,
      events: events.slice(-100), // Last 100 events
      summary: getAnalyticsSummary(),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${analytics.sessionId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    trackEvent('analytics_export');
  }, [analytics, events, getAnalyticsSummary, trackEvent]);

  // Clear analytics data
  const clearAnalytics = useCallback(() => {
    const newSessionId = generateSessionId();
    const now = Date.now();
    
    setAnalytics({
      sessionId: newSessionId,
      sessionStartTime: now,
      sessionDuration: 0,
      pageViews: {},
      queryBuilds: 0,
      queryExecutions: 0,
      savedQueries: 0,
      exports: 0,
      mostUsedTables: {},
      mostUsedColumns: {},
      averageQueryComplexity: 0,
      averageQueryTime: 0,
      totalDataProcessed: 0,
      cacheHitRate: 0,
      errors: [],
      errorRate: 0,
      featureUsage: {},
      hourlyActivity: {},
      dailyActivity: {},
    });

    setEvents([]);
    queryComplexityScores.current = [];
    queryTimes.current = [];
    totalEvents.current = 0;
    errorCount.current = 0;

    trackEvent('analytics_cleared');
  }, []);

  return {
    analytics,
    events: events.slice(-50), // Return last 50 events
    trackPageView,
    trackQueryBuild,
    trackQueryExecution,
    trackFeatureUsage,
    trackExport,
    trackSavedQuery,
    trackError,
    trackCachePerformance,
    trackEvent,
    getAnalyticsSummary,
    exportAnalytics,
    clearAnalytics,
  };
};

// Helper functions
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getMostUsed(obj: Record<string, number>): { key: string; count: number } | null {
  const entries = Object.entries(obj);
  if (entries.length === 0) return null;
  
  const [key, count] = entries.reduce((max, current) => 
    current[1] > max[1] ? current : max
  );
  
  return { key, count };
}

/**
 * Hook for error tracking and reporting
 */
export const useErrorTracking = () => {
  const { trackError } = useAnalytics();

  const reportError = useCallback((
    error: Error | string,
    context?: Record<string, any>,
    severity: AnalyticsError['severity'] = 'medium'
  ) => {
    const message = typeof error === 'string' ? error : error.message;
    const errorContext = typeof error === 'object' ? {
      stack: error.stack,
      name: error.name,
      ...context,
    } : context;

    trackError('ui_error', message, severity, errorContext);

    // In development, also log to console
    if (process.env.NODE_ENV === 'development') {
      console.error('Error tracked:', { message, severity, context: errorContext });
    }
  }, [trackError]);

  const reportNetworkError = useCallback((
    error: any,
    endpoint?: string,
    method?: string
  ) => {
    const message = error?.message || 'Network request failed';
    const context = {
      endpoint,
      method,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
    };

    trackError('network_error', message, 'high', context);
  }, [trackError]);

  const reportQueryError = useCallback((
    error: any,
    query?: QueryJSON
  ) => {
    const message = error?.message || 'Query execution failed';
    const context = {
      query: query ? JSON.stringify(query) : undefined,
      table: query?.from,
      selectCount: query?.select?.length,
      whereCount: query?.where?.length,
    };

    trackError('query_error', message, 'medium', context);
  }, [trackError]);

  return {
    reportError,
    reportNetworkError,
    reportQueryError,
  };
};