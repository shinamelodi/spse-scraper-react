import React, { createContext, useState, useContext, useEffect } from 'react';

// Create context
const SearchContext = createContext(null);

// Custom hook to use search context
export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within SearchProvider');
  }
  return context;
};

// Search Provider Component
export const SearchProvider = ({ children }) => {
  const [searchHistory, setSearchHistory] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      try {
        const history = JSON.parse(savedHistory);
        setSearchHistory(history);
        setRecentSearches(history.slice(0, 5));
      } catch (error) {
        console.error('Error loading search history:', error);
      }
    }
  }, []);

  // Add search to history
  const addToHistory = (searchData) => {
    const newSearch = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...searchData
    };

    const newHistory = [newSearch, ...searchHistory.slice(0, 49)];
    setSearchHistory(newHistory);
    setRecentSearches(newHistory.slice(0, 5));
    
    // Save to localStorage
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  // Clear history
  const clearHistory = () => {
    setSearchHistory([]);
    setRecentSearches([]);
    localStorage.removeItem('searchHistory');
  };

  // Context value
  const value = {
    searchHistory,
    recentSearches,
    isSearching,
    setIsSearching,
    addToHistory,
    clearHistory
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};