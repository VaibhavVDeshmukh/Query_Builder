import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export interface PerformanceMetrics {
  // Query performance
  queryExecutionTime: number | null;
  queryCount: number;
  averageQueryTime: number;
  
  // Cache performance
  cacheHitRate: number;
  cacheSize: number;
  activeCacheEntries: number;
  
  // Memory usage
  estimatedMemoryUsage: number;
  
  // Component performance
  renderCount: number;
  lastRenderTime: number;
  
  // Network performance
  networkRequests: number;
  failedRequests: number;
  
  // User interaction metrics
  userInteractions: number;
  lastInteractionTime: number;
}

export interface PerformanceAlert {
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: number;
  metric: keyof PerformanceMetrics;
  value: number;
  threshold: number;
}

/**
 * Hook for monitoring application performance metrics
 */
export const usePerformanceMonitoring = () => {
  const queryClient = useQueryClient();
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    queryExecutionTime: null,
    queryCount: 0,
    averageQueryTime: 0,
    cacheHitRate: 0,
    cacheSize: 0,
    activeCacheEntries: 0,
    estimatedMemoryUsage: 0,
    renderCount: 0,
    lastRenderTime: Date.now(),
    networkRequests: 0,
    failedRequests: 0,
    userInteractions: 0,
    lastInteractionTime: Date.now(),
  });

  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const queryTimesRef = useRef<number[]>([]);
  const renderCountRef = useRef(0);
  const networkStatsRef = useRef({ requests: 0, failures: 0, cacheHits: 0 });
  const initializedRef = useRef(false);

  // Performance thresholds
  const thresholds = {
    queryExecutionTime: 5000, // 5 seconds
    averageQueryTime: 2000, // 2 seconds
    cacheSize: 50, // 50 MB
    estimatedMemoryUsage: 100, // 100 MB
    failureRate: 0.1, // 10%
  };

  // Track render performance - FIXED: Only run once on mount
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      renderCountRef.current = 1;
      setMetrics(prev => ({
        ...prev,
        renderCount: 1,
        lastRenderTime: Date.now(),
      }));
    }
  }, []);

  // Monitor query cache
  const updateCacheMetrics = useCallback(() => {
    const cache = queryClient.getQueryCache();
    const queries = cache.getAll();
    
    const activeQueries = queries.filter(q => q.getObserversCount() > 0);
    const cachedQueries = queries.filter(q => q.state.data !== undefined);
    
    // Estimate memory usage (rough calculation)
    const estimatedMemory = queries.reduce((acc, query) => {
      if (query.state.data) {
        try {
          const dataSize = JSON.stringify(query.state.data).length;
          return acc + dataSize;
        } catch {
          return acc + 1000; // Fallback estimate
        }
      }
      return acc;
    }, 0);

    const cacheHitRate = networkStatsRef.current.requests > 0 
      ? networkStatsRef.current.cacheHits / networkStatsRef.current.requests 
      : 0;

    setMetrics(prev => ({
      ...prev,
      cacheSize: queries.length,
      activeCacheEntries: activeQueries.length,
      estimatedMemoryUsage: Math.round(estimatedMemory / 1024 / 1024 * 100) / 100, // MB
      cacheHitRate: Math.round(cacheHitRate * 100) / 100,
    }));

    // Check for performance alerts
    checkPerformanceAlerts({
      cacheSize: queries.length,
      estimatedMemoryUsage: estimatedMemory / 1024 / 1024,
    });
  }, [queryClient]);

  // Track query execution time
  const trackQueryExecution = useCallback((executionTime: number) => {
    queryTimesRef.current.push(executionTime);
    
    // Keep only last 50 query times for average calculation
    if (queryTimesRef.current.length > 50) {
      queryTimesRef.current = queryTimesRef.current.slice(-50);
    }

    const averageTime = queryTimesRef.current.reduce((a, b) => a + b, 0) / queryTimesRef.current.length;

    setMetrics(prev => ({
      ...prev,
      queryExecutionTime: executionTime,
      queryCount: prev.queryCount + 1,
      averageQueryTime: Math.round(averageTime),
    }));

    // Check for performance alerts
    checkPerformanceAlerts({
      queryExecutionTime: executionTime,
      averageQueryTime: averageTime,
    });
  }, []);

  // Track network requests
  const trackNetworkRequest = useCallback((success: boolean, fromCache: boolean = false) => {
    networkStatsRef.current.requests += 1;
    if (!success) {
      networkStatsRef.current.failures += 1;
    }
    if (fromCache) {
      networkStatsRef.current.cacheHits += 1;
    }

    const failureRate = networkStatsRef.current.failures / networkStatsRef.current.requests;

    setMetrics(prev => ({
      ...prev,
      networkRequests: networkStatsRef.current.requests,
      failedRequests: networkStatsRef.current.failures,
    }));

    // Check for performance alerts
    if (failureRate > thresholds.failureRate) {
      checkPerformanceAlerts({ failureRate });
    }
  }, []);

  // Track user interactions
  const trackUserInteraction = useCallback(() => {
    setMetrics(prev => ({
      ...prev,
      userInteractions: prev.userInteractions + 1,
      lastInteractionTime: Date.now(),
    }));
  }, []);

  // Check for performance alerts
  const checkPerformanceAlerts = useCallback((values: Partial<PerformanceMetrics & { failureRate: number }>) => {
    const newAlerts: PerformanceAlert[] = [];

    Object.entries(values).forEach(([key, value]) => {
      const threshold = thresholds[key as keyof typeof thresholds];
      if (threshold && value > threshold) {
        newAlerts.push({
          type: value > threshold * 1.5 ? 'error' : 'warning',
          message: `${key} (${value}) exceeds threshold (${threshold})`,
          timestamp: Date.now(),
          metric: key as keyof PerformanceMetrics,
          value,
          threshold,
        });
      }
    });

    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev.slice(-9), ...newAlerts]); // Keep last 10 alerts
    }
  }, []);

  // Clear old alerts
  const clearAlert = useCallback((timestamp: number) => {
    setAlerts(prev => prev.filter(alert => alert.timestamp !== timestamp));
  }, []);

  // Get performance summary
  const getPerformanceSummary = useCallback(() => {
    const recentAlerts = alerts.filter(alert => Date.now() - alert.timestamp < 5 * 60 * 1000); // Last 5 minutes
    
    return {
      status: recentAlerts.some(a => a.type === 'error') ? 'poor' : 
              recentAlerts.some(a => a.type === 'warning') ? 'fair' : 'good',
      score: Math.max(0, 100 - (recentAlerts.length * 10)),
      recommendations: generateRecommendations(),
    };
  }, [alerts]);

  // Generate performance recommendations
  const generateRecommendations = useCallback(() => {
    const recommendations: string[] = [];

    if (metrics.averageQueryTime > thresholds.averageQueryTime) {
      recommendations.push('Consider adding more specific filters to reduce query complexity');
    }

    if (metrics.cacheSize > 30) {
      recommendations.push('Clear unused cached queries to free up memory');
    }

    if (metrics.estimatedMemoryUsage > thresholds.estimatedMemoryUsage) {
      recommendations.push('Memory usage is high - consider implementing pagination or data virtualization');
    }

    const failureRate = metrics.networkRequests > 0 ? metrics.failedRequests / metrics.networkRequests : 0;
    if (failureRate > thresholds.failureRate) {
      recommendations.push('High network failure rate detected - check connection stability');
    }

    return recommendations;
  }, [metrics]);

  // Periodic cache metrics update
  useEffect(() => {
    const interval = setInterval(updateCacheMetrics, 10000); // Every 10 seconds
    return () => clearInterval(interval);
  }, [updateCacheMetrics]);

  return {
    metrics,
    alerts,
    trackQueryExecution,
    trackNetworkRequest,
    trackUserInteraction,
    clearAlert,
    getPerformanceSummary,
    updateCacheMetrics,
  };
};

/**
 * Hook for monitoring component render performance
 * FIXED: Uses refs only, no state updates to prevent infinite loops
 */
export const useRenderPerformance = (componentName: string) => {
  const renderCount = useRef(0);
  const renderTimes = useRef<number[]>([]);
  const renderStartTime = useRef<number>(performance.now());
  
  // Increment render count
  renderCount.current += 1;
  
  // Capture start time for this render
  const currentRenderStart = performance.now();
  
  // Calculate and store render time after render completes
  useEffect(() => {
    const renderTime = performance.now() - currentRenderStart;
    renderTimes.current.push(renderTime);
    
    // Keep only last 50 render times
    if (renderTimes.current.length > 50) {
      renderTimes.current = renderTimes.current.slice(-50);
    }
    
    // Log slow renders in development
    if (process.env.NODE_ENV === 'development' && renderTime > 16) {
      console.warn(`Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms (render #${renderCount.current})`);
    }
  },[]);
  
  // Return getter functions instead of state
  return {
    get count() {
      return renderCount.current;
    },
    get averageTime() {
      if (renderTimes.current.length === 0) return 0;
      const total = renderTimes.current.reduce((a, b) => a + b, 0);
      return Math.round((total / renderTimes.current.length) * 100) / 100;
    },
    get lastRenderTime() {
      return renderTimes.current.length > 0 
        ? Math.round(renderTimes.current[renderTimes.current.length - 1] * 100) / 100 
        : 0;
    },
  };
};

/**
 * Hook for monitoring memory usage
 */
export const useMemoryMonitoring = () => {
  const [memoryInfo, setMemoryInfo] = useState<{
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
    usagePercentage: number;
  } | null>(null);

  useEffect(() => {
    const updateMemoryInfo = () => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        const usagePercentage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100;
        
        setMemoryInfo({
          usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1024 / 1024 * 100) / 100, // MB
          totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1024 / 1024 * 100) / 100, // MB
          jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024 * 100) / 100, // MB
          usagePercentage: Math.round(usagePercentage * 100) / 100,
        });
      }
    };

    updateMemoryInfo();
    const interval = setInterval(updateMemoryInfo, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return memoryInfo;
};