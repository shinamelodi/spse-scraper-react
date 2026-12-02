// src/hooks/useSearch.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { useApi } from '../contexts/ApiContext';
import { useSearch as useSearchContext } from '../contexts/SearchContext';
import { useAuth } from '../contexts/AuthContext';
import { trackSearch, trackPerformance } from '../utils/analytics';
import { cacheService } from '../services/cache/localStorage';

/**
 * Custom hook untuk pencarian dengan fitur:
 * 1. Cache management
 * 2. Auto-cancel pending requests
 * 3. Performance tracking
 * 4. Error handling
 */
export const useSearch = () => {
  const { searchVendor, searchPackage } = useApi();
  const { 
    searchType, 
    filters, 
    setResults, 
    setLoading, 
    setError 
  } = useSearchContext();
  
  const { user } = useAuth();
  
  const [searchState, setSearchState] = useState({
    isSearching: false,
    lastSearchId: null,
    cacheHits: 0,
    cacheMisses: 0
  });
  
  const abortControllerRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Cleanup function
  const cleanupSearch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }
  }, []);

  // Auto cleanup pada unmount
  useEffect(() => {
    return () => {
      cleanupSearch();
    };
  }, [cleanupSearch]);

  /**
   * Generate cache key berdasarkan parameter pencarian
   */
  const generateCacheKey = useCallback((params) => {
    const keyParts = [
      searchType,
      params.keyword || params.vendor || '',
      params.tahun || '2026',
      params.mode || 'pu',
      JSON.stringify(filters)
    ];
    return `search_${keyParts.join('_')}`.replace(/\s+/g, '_');
  }, [searchType, filters]);

  /**
   * Pencarian vendor dengan cache
   */
  const searchVendorWithCache = useCallback(async (params) => {
    const cacheKey = generateCacheKey(params);
    const cachedData = cacheService.get(cacheKey);
    
    if (cachedData) {
      setSearchState(prev => ({ ...prev, cacheHits: prev.cacheHits + 1 }));
      return cachedData;
    }
    
    setSearchState(prev => ({ ...prev, cacheMisses: prev.cacheMisses + 1 }));
    const data = await searchVendor(params);
    
    // Cache hasil dengan TTL 30 menit
    if (data && data.length > 0) {
      cacheService.set(cacheKey, data, 30 * 60 * 1000);
    }
    
    return data;
  }, [searchVendor, generateCacheKey]);

  /**
   * Pencarian package dengan cache
   */
  const searchPackageWithCache = useCallback(async (params) => {
    const cacheKey = generateCacheKey(params);
    const cachedData = cacheService.get(cacheKey);
    
    if (cachedData) {
      setSearchState(prev => ({ ...prev, cacheHits: prev.cacheHits + 1 }));
      return cachedData;
    }
    
    setSearchState(prev => ({ ...prev, cacheMisses: prev.cacheMisses + 1 }));
    const data = await searchPackage(params);
    
    // Cache hasil dengan TTL 15 menit
    if (data && data.length > 0) {
      cacheService.set(cacheKey, data, 15 * 60 * 1000);
    }
    
    return data;
  }, [searchPackage, generateCacheKey]);

  /**
   * Main search function
   */
  const performSearch = useCallback(async (customParams = {}) => {
    cleanupSearch(); // Cancel any pending search
    
    const searchId = Date.now().toString();
    setSearchState(prev => ({ ...prev, lastSearchId: searchId, isSearching: true }));
    
    // Setup abort controller untuk cancel search
    abortControllerRef.current = new AbortController();
    
    setLoading(true);
    setError(null);
    
    try {
      // Start performance tracking
      const searchStartTime = performance.now();
      
      let results = [];
      const searchParams = {
        ...customParams,
        tahun: customParams.tahun || filters.tahun || '2026',
        mode: customParams.mode || filters.mode || 'pu'
      };
      
      if (searchType === 'vendor' || customParams.searchType === 'vendor') {
        if (!searchParams.vendor && !customParams.vendor) {
          throw new Error('Nama vendor diperlukan');
        }
        
        results = await searchVendorWithCache({
          vendor: searchParams.vendor || customParams.vendor,
          tahun: searchParams.tahun,
          mode: searchParams.mode,
          limit: filters.limit || 10
        });
        
      } else if (searchType === 'package' || customParams.searchType === 'package') {
        if (!searchParams.keyword && !customParams.keyword) {
          throw new Error('Kata kunci diperlukan');
        }
        
        results = await searchPackageWithCache({
          keyword: searchParams.keyword || customParams.keyword,
          tahun: searchParams.tahun,
          limit: filters.limit || 5
        });
      }
      
      // Calculate performance
      const searchDuration = performance.now() - searchStartTime;
      trackPerformance('SearchDuration', searchDuration);
      
      // Track analytics
      if (user) {
        trackSearch(searchType || customParams.searchType, {
          query: searchParams.vendor || searchParams.keyword || '',
          tahun: searchParams.tahun,
          mode: searchParams.mode,
          duration: Math.round(searchDuration),
          resultCount: results.length,
          cacheHit: searchState.cacheHits > 0
        });
      }
      
      // Update results
      setResults(results);
      
      // Save to recent searches jika user login
      if (user && results.length > 0) {
        try {
          await fetch('/api/saved/searches', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              search_type: searchType || customParams.searchType,
              query: searchParams.vendor || searchParams.keyword || '',
              parameters: searchParams,
              result_count: results.length
            })
          });
        } catch (error) {
          // Error handling tanpa console.log
        }
      }
      
      return results;
      
    } catch (error) {
      // Handle abort error khusus
      if (error.name === 'AbortError') {
        return [];
      }
      
      setError(error.message || 'Terjadi kesalahan saat mencari');
      
      // Track error analytics
      if (window.ga) {
        window.ga('send', 'exception', {
          exDescription: `Search Error: ${error.message}`,
          exFatal: false
        });
      }
      
      throw error;
      
    } finally {
      // Only update state jika ini masih search yang sama
      if (searchState.lastSearchId === searchId) {
        setLoading(false);
        setSearchState(prev => ({ ...prev, isSearching: false }));
      }
      
      cleanupSearch();
    }
  }, [
    searchType,
    filters,
    searchVendorWithCache,
    searchPackageWithCache,
    setLoading,
    setResults,
    setError,
    user,
    searchState,
    cleanupSearch
  ]);

  /**
   * Clear cache untuk search tertentu
   */
  const clearCache = useCallback((pattern = '') => {
    if (pattern) {
      cacheService.clearByPattern(pattern);
    } else {
      // Clear semua cache search
      cacheService.clearByPattern('search_');
    }
    
    setSearchState(prev => ({ ...prev, cacheHits: 0, cacheMisses: 0 }));
  }, []);

  /**
   * Cancel current search
   */
  const cancelSearch = useCallback(() => {
    cleanupSearch();
    setLoading(false);
    setSearchState(prev => ({ ...prev, isSearching: false }));
  }, [cleanupSearch, setLoading]);

  /**
   * Debounced search untuk real-time suggestions
   */
  const debouncedSearch = useCallback((searchFn, delay = 300) => {
    return (...args) => {
      cleanupSearch();
      
      searchTimeoutRef.current = setTimeout(() => {
        searchFn(...args);
      }, delay);
    };
  }, [cleanupSearch]);

  /**
   * Get search statistics
   */
  const getSearchStats = useCallback(() => {
    return {
      cacheHits: searchState.cacheHits,
      cacheMisses: searchState.cacheMisses,
      cacheHitRate: searchState.cacheHits + searchState.cacheMisses > 0 
        ? Math.round((searchState.cacheHits / (searchState.cacheHits + searchState.cacheMisses)) * 100)
        : 0,
      isSearching: searchState.isSearching,
      lastSearchId: searchState.lastSearchId
    };
  }, [searchState]);

  return {
    performSearch,
    cancelSearch,
    clearCache,
    debouncedSearch,
    getSearchStats,
    isSearching: searchState.isSearching
  };
};