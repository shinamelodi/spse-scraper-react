import React, { createContext, useState, useContext, useCallback } from 'react';

// Create context
const AnalyticsContext = createContext(null);

// Custom hook to use analytics context
export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within AnalyticsProvider');
  }
  return context;
};

// Analytics Provider Component
export const AnalyticsProvider = ({ children }) => {
  const [analytics, setAnalytics] = useState({
    pageViews: 0,
    searches: 0,
    exports: 0,
    sessionStart: new Date()
  });

  // Track page view
  const trackPageView = useCallback((page) => {
    console.log(`[Analytics] Page view: ${page}`);
    setAnalytics(prev => ({
      ...prev,
      pageViews: prev.pageViews + 1
    }));
  }, []);

  // Track search
  const trackSearch = useCallback((type, query) => {
    console.log(`[Analytics] Search: ${type} - ${query}`);
    setAnalytics(prev => ({
      ...prev,
      searches: prev.searches + 1
    }));
  }, []);

  // Track export
  const trackExport = useCallback((type) => {
    console.log(`[Analytics] Export: ${type}`);
    setAnalytics(prev => ({
      ...prev,
      exports: prev.exports + 1
    }));
  }, []);

  // Get session duration
  const getSessionDuration = useCallback(() => {
    const now = new Date();
    const diff = now - analytics.sessionStart;
    return Math.floor(diff / 1000); // Return in seconds
  }, [analytics.sessionStart]);

  // Context value
  const value = {
    analytics,
    trackPageView,
    trackSearch,
    trackExport,
    getSessionDuration
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};