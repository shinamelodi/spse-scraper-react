import React, { createContext, useState, useContext, useCallback } from 'react';

const AnalyticsContext = createContext(null);

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within AnalyticsProvider');
  }
  return context;
};

export const AnalyticsProvider = ({ children }) => {
  const [analytics, setAnalytics] = useState({
    pageViews: 0,
    searches: 0,
    exports: 0,
    sessionStart: new Date()
  });

  const trackPageView = useCallback((page) => {
    setAnalytics(prev => ({
      ...prev,
      pageViews: prev.pageViews + 1
    }));
  }, []);

  const trackSearch = useCallback((type, query) => {
    setAnalytics(prev => ({
      ...prev,
      searches: prev.searches + 1
    }));
  }, []);

  const trackExport = useCallback((type) => {
    setAnalytics(prev => ({
      ...prev,
      exports: prev.exports + 1
    }));
  }, []);

  const getSessionDuration = useCallback(() => {
    const now = new Date();
    const diff = now - analytics.sessionStart;
    return Math.floor(diff / 1000);
  }, [analytics.sessionStart]);

  const getRecentSearches = useCallback(() => {
    try {
      const saved = localStorage.getItem('searchHistory');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }, []);

  const getDashboardData = useCallback(() => {
    const history = getRecentSearches();
    const vendorCount = history.filter(item => item.type === 'vendor').length;
    const packageCount = history.filter(item => item.type === 'package').length;

    return {
      summary: {
        total_searches: Math.max(history.length, analytics.searches),
        vendors_tracked: vendorCount,
        packages_found: packageCount,
        export_count: analytics.exports
      },
      searches_by_type: {
        vendor: vendorCount,
        package: packageCount
      },
      recent_activity: history.slice(0, 10)
    };
  }, [analytics.exports, analytics.searches, getRecentSearches]);

  const clearAnalytics = useCallback(() => {
    setAnalytics({
      pageViews: 0,
      searches: 0,
      exports: 0,
      sessionStart: new Date()
    });
  }, []);

  const value = {
    analytics,
    trackPageView,
    trackSearch,
    trackExport,
    getSessionDuration,
    getDashboardData,
    getRecentSearches,
    clearAnalytics
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};
