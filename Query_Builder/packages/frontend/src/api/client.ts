import axios, { AxiosError, AxiosResponse, AxiosRequestConfig } from 'axios';
import { store } from '../store';
import { showErrorNotification } from '../store/slices/notificationSlice';

// Performance monitoring
let requestCount = 0;
let failureCount = 0;
let cacheHitCount = 0;

// Simple request cache for GET requests
const requestCache = new Map<string, { data: any; timestamp: number; ttl: number }>();
const CACHE_TTL = 30 * 1000; // 30 seconds default TTL

// Create axios instance with performance optimizations
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  // Enable compression
  decompress: true,
  // Optimize for performance
  maxRedirects: 3,
  maxContentLength: 50 * 1024 * 1024, // 50MB
  maxBodyLength: 50 * 1024 * 1024, // 50MB
});

// Cache utilities
const getCacheKey = (config: AxiosRequestConfig): string => {
  const { method, url, params, data } = config;
  return `${method}:${url}:${JSON.stringify(params)}:${JSON.stringify(data)}`;
};

const isCacheable = (config: AxiosRequestConfig): boolean => {
  return config.method?.toLowerCase() === 'get' && !config.headers?.['Cache-Control']?.includes('no-cache');
};

const getCachedResponse = (cacheKey: string): any | null => {
  const cached = requestCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    cacheHitCount++;
    return cached.data;
  }
  if (cached) {
    requestCache.delete(cacheKey); // Remove expired cache
  }
  return null;
};

const setCachedResponse = (cacheKey: string, data: any, ttl: number = CACHE_TTL): void => {
  // Limit cache size to prevent memory issues
  if (requestCache.size > 100) {
    const oldestKey = requestCache.keys().next().value;
    requestCache.delete(oldestKey);
  }
  
  requestCache.set(cacheKey, {
    data,
    timestamp: Date.now(),
    ttl,
  });
};

// Request interceptor with caching and performance monitoring
apiClient.interceptors.request.use(
  (config) => {
    const startTime = Date.now();
    config.metadata = { startTime };

    // Check cache for GET requests
    if (isCacheable(config)) {
      const cacheKey = getCacheKey(config);
      const cachedResponse = getCachedResponse(cacheKey);
      
      if (cachedResponse) {
        // Return cached response
        config.adapter = () => {
          return Promise.resolve({
            data: cachedResponse,
            status: 200,
            statusText: 'OK',
            headers: { 'x-cache': 'HIT' },
            config,
          });
        };
      }
    }

    // Performance monitoring
    requestCount++;
    
    return config;
  },
  (error) => {
    failureCount++;
    return Promise.reject(error);
  }
);

// Response interceptor with caching, error handling, and performance monitoring
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const config = response.config as any;
    const duration = Date.now() - (config.metadata?.startTime || Date.now());
    
    // Log slow requests in development
    if (process.env.NODE_ENV === 'development' && duration > 1000) {
      console.warn(`Slow API request: ${config.method?.toUpperCase()} ${config.url} took ${duration}ms`);
    }

    // Cache successful GET responses
    if (isCacheable(config) && response.status === 200 && !response.headers['x-cache']) {
      const cacheKey = getCacheKey(config);
      const ttl = getCacheTTL(config.url);
      setCachedResponse(cacheKey, response.data, ttl);
    }

    // Add performance metadata to response
    response.metadata = {
      duration,
      cached: !!response.headers['x-cache'],
      requestCount,
      failureCount,
      cacheHitCount,
    };

    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as any;
    const duration = Date.now() - (config?.metadata?.startTime || Date.now());
    
    failureCount++;
    
    // Log error details in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`API Error: ${config?.method?.toUpperCase()} ${config?.url}`, {
        status: error.response?.status,
        duration,
        error: error.message,
      });
    }

    // Enhanced error handling with user-friendly messages
    const errorData = error.response?.data as any;
    const errorMessage = errorData?.error?.message || error.message;
    
    if (error.response?.status === 403) {
      // Forbidden - user doesn't have permission
      store.dispatch(showErrorNotification(
        'Access Denied',
        'You do not have permission to perform this action.',
        5000
      ));
    } else if (error.response?.status === 429) {
      // Rate limited
      store.dispatch(showErrorNotification(
        'Rate Limit Exceeded',
        'Please wait a moment before trying again.',
        5000
      ));
    } else if (error.response?.status === 413) {
      // Payload too large
      store.dispatch(showErrorNotification(
        'Request Too Large',
        'The request is too large. Please try with less data.',
        5000
      ));
    } else if (error.response?.status === 408) {
      // Request timeout
      store.dispatch(showErrorNotification(
        'Request Timeout',
        'The request took too long. Please try again.',
        5000
      ));
    } else if (error.response && error.response.status >= 500) {
      // Server error
      store.dispatch(showErrorNotification(
        'Server Error',
        'An unexpected server error occurred. Please try again later.',
        5000
      ));
    } else if (error.response && error.response.status >= 400) {
      // Other client errors
      store.dispatch(showErrorNotification(
        'Request Failed',
        errorMessage,
        5000
      ));
    } else if (error.code === 'ECONNABORTED') {
      // Network timeout
      store.dispatch(showErrorNotification(
        'Connection Timeout',
        'The request timed out. Please check your connection and try again.',
        5000
      ));
    } else if (error.code === 'ERR_NETWORK') {
      // Network error
      store.dispatch(showErrorNotification(
        'Network Error',
        'Unable to connect to the server. Please check your connection.',
        5000
      ));
    }

    return Promise.reject(error);
  }
);

// Cache TTL configuration based on endpoint
const getCacheTTL = (url?: string): number => {
  if (!url) return CACHE_TTL;
  
  // Longer cache for relatively static data
  if (url.includes('/metadata')) return 5 * 60 * 1000; // 5 minutes
  if (url.includes('/auth/me')) return 2 * 60 * 1000; // 2 minutes
  if (url.includes('/savedQueries')) return 1 * 60 * 1000; // 1 minute
  
  // Shorter cache for dynamic data
  if (url.includes('/query/run')) return 30 * 1000; // 30 seconds
  if (url.includes('/export')) return 10 * 1000; // 10 seconds
  
  return CACHE_TTL; // Default 30 seconds
};

// Performance monitoring utilities
export const getApiPerformanceStats = () => ({
  requestCount,
  failureCount,
  cacheHitCount,
  cacheSize: requestCache.size,
  successRate: requestCount > 0 ? ((requestCount - failureCount) / requestCount) * 100 : 100,
  cacheHitRate: requestCount > 0 ? (cacheHitCount / requestCount) * 100 : 0,
});

// Cache management utilities
export const clearApiCache = () => {
  requestCache.clear();
  cacheHitCount = 0;
};

export const getCacheInfo = () => ({
  size: requestCache.size,
  entries: Array.from(requestCache.entries()).map(([key, value]) => ({
    key,
    timestamp: value.timestamp,
    ttl: value.ttl,
    age: Date.now() - value.timestamp,
    expired: Date.now() - value.timestamp > value.ttl,
  })),
});

// Preload critical data
export const preloadCriticalData = async () => {
  try {
    // Preload metadata in the background
    apiClient.get('/metadata');
  } catch (error) {
    // Silently fail for preloading
    console.warn('Failed to preload critical data:', error);
  }
};

// Request deduplication for identical concurrent requests
const pendingRequests = new Map<string, Promise<AxiosResponse>>();

export const createDedupedRequest = (config: AxiosRequestConfig): Promise<AxiosResponse> => {
  const key = getCacheKey(config);
  
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key)!;
  }
  
  const request = apiClient(config).finally(() => {
    pendingRequests.delete(key);
  });
  
  pendingRequests.set(key, request);
  return request;
};

export default apiClient;