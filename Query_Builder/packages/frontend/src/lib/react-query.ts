import { QueryClient } from '@tanstack/react-query';

// Enhanced query client with performance optimizations
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      // Enhanced caching strategy for better performance
      staleTime: 5 * 60 * 1000, // 5 minutes - data considered fresh
      gcTime: 15 * 60 * 1000, // 15 minutes - keep in memory longer for better UX
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: 'always', // Always refetch on mount for data consistency
      
      // Performance optimizations
      networkMode: 'online', // Only run queries when online
      notifyOnChangeProps: 'all', // Optimize re-renders
      
      // Enhanced error handling
      throwOnError: false, // Handle errors gracefully in components
      
      // Query deduplication and batching
      refetchInterval: false, // Disable automatic refetching by default
      refetchIntervalInBackground: false,
      
      // Add global error handling
      onError: (error: any) => {
        console.error('Query error:', error);
        // Additional error tracking can be added here
      },
    },
    mutations: {
      retry: false,
      networkMode: 'online',
      throwOnError: false,
      onError: (error: any) => {
        console.error('Mutation error:', error);
        // Additional error tracking can be added here
      },
    },
  },
});

// Performance monitoring utilities
export const getQueryCacheStats = () => {
  const cache = queryClient.getQueryCache();
  const queries = cache.getAll();
  
  return {
    totalQueries: queries.length,
    activeQueries: queries.filter(q => q.getObserversCount() > 0).length,
    staleQueries: queries.filter(q => q.isStale()).length,
    cachedQueries: queries.filter(q => q.state.data !== undefined).length,
    errorQueries: queries.filter(q => q.state.error !== null).length,
    memoryUsage: queries.reduce((acc, q) => {
      const dataSize = q.state.data ? JSON.stringify(q.state.data).length : 0;
      return acc + dataSize;
    }, 0),
  };
};

// Cache optimization utilities
export const optimizeQueryCache = () => {
  const cache = queryClient.getQueryCache();
  const queries = cache.getAll();
  
  // Remove stale queries that haven't been accessed recently
  const staleThreshold = Date.now() - (30 * 60 * 1000); // 30 minutes
  
  queries.forEach(query => {
    if (query.state.dataUpdatedAt < staleThreshold && query.getObserversCount() === 0) {
      cache.remove(query);
    }
  });
  
  return getQueryCacheStats();
};

// Prefetch utilities for better performance
export const prefetchMetadata = () => {
  return queryClient.prefetchQuery({
    queryKey: ['metadata'],
    queryFn: async () => {
      const { getMetadata } = await import('../api/metadata');
      return getMetadata();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes for metadata
  });
};

export const prefetchSavedQueries = () => {
  return queryClient.prefetchQuery({
    queryKey: ['savedQueries'],
    queryFn: async () => {
      const { getSavedQueries } = await import('../api/savedQueries');
      return getSavedQueries();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes for saved queries
  });
};

// Preload critical data
export const preloadCriticalData = async () => {
  try {
    // Preload metadata in the background
    await prefetchMetadata();
  } catch (error) {
    // Silently fail for preloading
    console.warn('Failed to preload critical data:', error);
  }
};