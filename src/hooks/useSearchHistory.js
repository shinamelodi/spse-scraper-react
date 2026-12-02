// frontend/src/hooks/useSearchHistory.js
import { useState, useEffect, useCallback } from 'react';

export const useSearchHistory = (maxHistory = 50) => {
  const [history, setHistory] = useState([]);
  const [savedFilters, setSavedFilters] = useState([]);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('search_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    const savedFilters = localStorage.getItem('saved_filters');
    if (savedFilters) {
      setSavedFilters(JSON.parse(savedFilters));
    }
  }, []);

  const addToHistory = useCallback((searchParams, searchType, results) => {
    const newEntry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      searchType,
      params: searchParams,
      resultCount: results?.length || 0,
      results: results?.slice(0, 10) // Save only first 10 results for preview
    };

    setHistory(prev => {
      const updated = [newEntry, ...prev].slice(0, maxHistory);
      localStorage.setItem('search_history', JSON.stringify(updated));
      return updated;
    });
  }, [maxHistory]);

  const saveFilter = useCallback((filterName, filterParams, searchType) => {
    const newFilter = {
      id: Date.now(),
      name: filterName,
      searchType,
      params: filterParams,
      createdAt: new Date().toISOString()
    };

    setSavedFilters(prev => {
      const updated = [...prev, newFilter];
      localStorage.setItem('saved_filters', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteFilter = useCallback((filterId) => {
    setSavedFilters(prev => {
      const updated = prev.filter(f => f.id !== filterId);
      localStorage.setItem('saved_filters', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('search_history');
  }, []);

  const getSimilarSearches = useCallback((currentParams) => {
    return history.filter(entry => {
      // Simple similarity check
      return Object.keys(currentParams).some(key => 
        entry.params[key] && entry.params[key] === currentParams[key]
      );
    }).slice(0, 5);
  }, [history]);

  return {
    history,
    savedFilters,
    addToHistory,
    saveFilter,
    deleteFilter,
    clearHistory,
    getSimilarSearches
  };
};