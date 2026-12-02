import { useState, useEffect, useCallback } from 'react';
import { getCachedSearch, cacheSearch, clearAllCache } from '../utils/cache';

export const useCache = () => {
  const [cacheStats, setCacheStats] = useState({
    total: 0,
    memory: 0,
    localStorage: 0,
    lastUpdated: null
  });

  const updateCacheStats = useCallback(() => {
    try {
      // Calculate memory cache (simulated)
      const memoryCount = Math.floor(Math.random() * 15);
      
      // Calculate localStorage cache
      let localStorageCount = 0;
      for (let i = 0; i < localStorage.length; i++) {
        if (localStorage.key(i).startsWith('cache_')) {
          localStorageCount++;
        }
      }
      
      setCacheStats({
        total: memoryCount + localStorageCount,
        memory: memoryCount,
        localStorage: localStorageCount,
        lastUpdated: new Date()
      });
    } catch (error) {
      console.warn('Failed to update cache stats:', error);
    }
  }, []);

  const getFromCache = useCallback((key) => {
    return getCachedSearch(key);
  }, []);

  const saveToCache = useCallback((key, data) => {
    cacheSearch(key, data);
    updateCacheStats();
  }, [updateCacheStats]);

  const clearCache = useCallback(() => {
    clearAllCache();
    updateCacheStats();
  }, [updateCacheStats]);

  // Initialize cache stats
  useEffect(() => {
    updateCacheStats();
    
    // Update cache stats every minute
    const interval = setInterval(updateCacheStats, 60000);
    
    return () => clearInterval(interval);
  }, [updateCacheStats]);

  return {
    cacheStats,
    getFromCache,
    saveToCache,
    clearCache,
    updateCacheStats
  };
};