// src/hooks/useOptimizedSearch.js
import { useState, useCallback, useRef, useEffect } from 'react';
import { debounce, throttle, memoize } from '../utils/performance';
import { performanceMonitor } from '../utils/performance';

export const useOptimizedSearch = (searchFunction, options = {}) => {
  const {
    debounceMs = 300,
    throttleMs = 1000,
    useDebounce = true,
    useThrottle = false,
    maxCacheSize = 50,
    enablePerformanceTracking = true
  } = options;

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cacheHits, setCacheHits] = useState(0);
  
  const cacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);
  const searchIdRef = useRef(0);

  // Create memoized search function
  const memoizedSearch = useCallback(
    memoize(async (query, year, mode) => {
      if (enablePerformanceTracking) {
        performanceMonitor.start(`Search_${query}`);
      }
      
      try {
        const data = await searchFunction(query, year, mode);
        
        if (enablePerformanceTracking) {
          performanceMonitor.end(`Search_${query}`);
        }
        
        return data;
      } catch (err) {
        if (enablePerformanceTracking) {
          performanceMonitor.end(`Search_${query}`);
        }
        throw err;
      }
    }),
    [searchFunction, enablePerformanceTracking]
  );

  // Cleanup cache when it gets too large
  useEffect(() => {
    const cache = cacheRef.current;
    if (cache.size > maxCacheSize) {
      // Remove oldest entries (first 10)
      const keys = Array.from(cache.keys()).slice(0, 10);
      keys.forEach(key => cache.delete(key));
      
      if (process.env.NODE_ENV === 'development') {
        console.debug(`🧹 [Cache] Cleaned ${keys.length} old entries`);
      }
    }
  }, [cacheRef.current.size, maxCacheSize]);

  // Optimized search implementation
  const performSearch = useCallback(async (query, year = '2026', mode = 'pu') => {
    if (!query || query.trim().length < 2) {
      setResults([]);
      setError(null);
      return;
    }

    const searchId = ++searchIdRef.current;
    const cacheKey = `${query}_${year}_${mode}`;
    
    // Check cache first
    if (cacheRef.current.has(cacheKey)) {
      setCacheHits(prev => prev + 1);
      const cachedResults = cacheRef.current.get(cacheKey);
      setResults(cachedResults);
      setLoading(false);
      setError(null);
      
      if (process.env.NODE_ENV === 'development') {
        console.debug(`🎯 [Cache] Hit for: ${query}`);
      }
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();
    
    setLoading(true);
    setError(null);

    try {
      const data = await memoizedSearch(query, year, mode);
      
      // Only update if this is the most recent search
      if (searchId === searchIdRef.current) {
        setResults(data);
        setLoading(false);
        
        // Cache the results
        cacheRef.current.set(cacheKey, data);
        
        if (process.env.NODE_ENV === 'development') {
          console.debug(`💾 [Cache] Stored: ${query} (size: ${cacheRef.current.size})`);
        }
      }
    } catch (err) {
      // Only update if this is the most recent search
      if (searchId === searchIdRef.current) {
        if (err.name === 'AbortError') {
          console.debug('🔇 [Search] Request cancelled');
        } else {
          setError(err.message || 'Search failed');
          console.error('❌ [Search] Error:', err);
        }
        setLoading(false);
      }
    }
  }, [memoizedSearch]);

  // Apply optimization based on configuration
  let optimizedSearch = performSearch;
  
  if (useDebounce) {
    optimizedSearch = debounce(performSearch, debounceMs);
  }
  
  if (useThrottle) {
    optimizedSearch = throttle(performSearch, throttleMs);
  }

  // Clear cache function
  const clearCache = useCallback(() => {
    cacheRef.current.clear();
    setCacheHits(0);
    
    if (process.env.NODE_ENV === 'development') {
      console.debug('🗑️ [Cache] Cleared all entries');
    }
  }, []);

  // Get cache statistics
  const getCacheStats = useCallback(() => ({
    size: cacheRef.current.size,
    hits: cacheHits,
    keys: Array.from(cacheRef.current.keys())
  }), [cacheHits]);

  return {
    search: optimizedSearch,
    results,
    loading,
    error,
    clearCache,
    getCacheStats,
    cacheSize: cacheRef.current.size,
    cacheHits
  };
};