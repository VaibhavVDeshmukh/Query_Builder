import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QueryJSON } from '../types/query';
import { validateQuery as validateQueryAPI } from '../api/query';
import { validateQuery as validateQueryLocal, ValidationResult } from '../utils/queryValidation';
import { getMetadata } from '../api/metadata';

export interface UseDebouncedQueryOptions {
  debounceMs?: number;
  enableServerValidation?: boolean;
  enableLocalValidation?: boolean;
}

export interface DebouncedQueryResult {
  debouncedQuery: QueryJSON | null;
  isDebouncing: boolean;
  localValidation: ValidationResult | null;
  serverValidation: { isValid: boolean; errors: string[] } | null;
  isValidating: boolean;
}

/**
 * Hook for debounced query validation with both local and server-side validation
 * Optimizes performance by reducing validation calls during rapid query changes
 */
export const useDebouncedQuery = (
  query: QueryJSON | null,
  options: UseDebouncedQueryOptions = {}
): DebouncedQueryResult => {
  const {
    debounceMs = 500,
    enableServerValidation = true,
    enableLocalValidation = true,
  } = options;

  const [debouncedQuery, setDebouncedQuery] = useState<QueryJSON | null>(query);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();

  // Debounce query changes
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    setIsDebouncing(true);

    debounceTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(query);
      setIsDebouncing(false);
    }, debounceMs);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [query, debounceMs]);

  // Fetch metadata for local validation
  const { data: metadata } = useQuery({
    queryKey: ['metadata'],
    queryFn: getMetadata,
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: enableLocalValidation,
  });

  // Local validation (immediate, no API call)
  const localValidation = useCallback((): ValidationResult | null => {
    if (!enableLocalValidation || !debouncedQuery || !metadata) {
      return null;
    }

    try {
      return validateQueryLocal(debouncedQuery, metadata.schema, metadata.permissions);
    } catch (error) {
      console.error('Local validation error:', error);
      return {
        isValid: false,
        errors: ['Local validation failed'],
        warnings: [],
        complexity: {
          score: 1,
          level: 'Low',
          factors: [],
          estimatedRows: null,
        },
      };
    }
  }, [debouncedQuery, metadata, enableLocalValidation]);

  // Server-side validation (debounced API call)
  const serverValidationQuery = useQuery({
    queryKey: ['queryValidation', debouncedQuery],
    queryFn: () => validateQueryAPI(debouncedQuery!),
    enabled: enableServerValidation && !!debouncedQuery && !!debouncedQuery.from,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    retry: 1, // Only retry once for validation
    refetchOnWindowFocus: false,
  });

  return {
    debouncedQuery,
    isDebouncing,
    localValidation: localValidation(),
    serverValidation: serverValidationQuery.data || null,
    isValidating: serverValidationQuery.isFetching,
  };
};

/**
 * Hook for debounced query execution with caching optimization
 */
export const useDebouncedQueryExecution = (
  query: QueryJSON | null,
  options: { debounceMs?: number; enabled?: boolean } = {}
) => {
  const { debounceMs = 1000, enabled = true } = options;
  const [debouncedQuery, setDebouncedQuery] = useState<QueryJSON | null>(query);
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!enabled) return;

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [query, debounceMs, enabled]);

  return {
    debouncedQuery,
    isDebouncing: query !== debouncedQuery,
  };
};

/**
 * Hook for optimized query result caching with intelligent cache keys
 */
export const useOptimizedQueryCache = (query: QueryJSON | null) => {
  const generateCacheKey = useCallback((q: QueryJSON | null) => {
    if (!q) return null;

    // Create a stable cache key that ignores order of certain properties
    const normalizedQuery = {
      from: q.from,
      select: [...(q.select || [])].sort((a, b) => a.column.localeCompare(b.column)),
      where: [...(q.where || [])].sort((a, b) => a.column.localeCompare(b.column)),
      joins: [...(q.joins || [])].sort((a, b) => a.table.localeCompare(b.table)),
      groupBy: [...(q.groupBy || [])].sort(),
      having: [...(q.having || [])].sort((a, b) => a.column.localeCompare(b.column)),
      orderBy: q.orderBy, // Order matters for orderBy
      limit: q.limit,
      offset: q.offset,
    };

    return JSON.stringify(normalizedQuery);
  }, []);

  const cacheKey = generateCacheKey(query);

  return {
    cacheKey,
    isQueryCacheable: !!cacheKey,
  };
};