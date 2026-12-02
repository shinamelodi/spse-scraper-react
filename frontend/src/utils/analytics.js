/**
 * Analytics Utility Functions
 * Helper functions for tracking and analyzing user search activities
 */

// Performance monitoring utility
export const performanceMonitor = {
  timers: new Map(),
  
  start: function(timerName) {
    if (this.timers.has(timerName)) {
      console.warn(`Timer '⏱️ ${timerName}' already exists`);
      return;
    }
    this.timers.set(timerName, {
      startTime: performance.now(),
      endTime: null,
      duration: null
    });
    console.log(`⏱️ ${timerName} started`);
  },
  
  end: function(timerName) {
    if (!this.timers.has(timerName)) {
      console.warn(`Timer '⏱️ ${timerName}' not found`);
      return;
    }
    
    const timer = this.timers.get(timerName);
    timer.endTime = performance.now();
    timer.duration = timer.endTime - timer.startTime;
    
    console.log(`⏱️ ${timerName}: ${timer.duration.toFixed(2)}ms`);
    console.log(`📊 ${timerName}: ${(timer.duration).toFixed(2)}ms`);
    
    return timer.duration;
  },
  
  getDuration: function(timerName) {
    return this.timers.get(timerName)?.duration || 0;
  },
  
  clear: function(timerName) {
    this.timers.delete(timerName);
  },
  
  clearAll: function() {
    this.timers.clear();
  }
};

// Format search query for display
export const formatSearchQuery = (query) => {
  if (!query || typeof query !== 'string') return '';
  
  // Trim and limit length
  const trimmed = query.trim();
  return trimmed.length > 50 ? trimmed.substring(0, 50) + '...' : trimmed;
};

// Calculate comprehensive search statistics
export const calculateSearchStats = (searches) => {
  if (!searches || !Array.isArray(searches) || searches.length === 0) {
    return {
      total: 0,
      vendors: 0,
      packages: 0,
      avgResults: 0,
      lastSearch: null,
      totalResults: 0,
      successRate: 0,
      mostFrequentType: null,
      timeStats: {
        earliest: null,
        latest: null,
        averagePerDay: 0
      }
    };
  }

  const vendors = searches.filter(s => s.search_type === 'vendor').length;
  const packages = searches.filter(s => s.search_type === 'package').length;
  
  const totalResults = searches.reduce((sum, search) => sum + (search.result_count || 0), 0);
  const avgResults = searches.length > 0 ? Math.round(totalResults / searches.length) : 0;
  
  const successfulSearches = searches.filter(s => (s.result_count || 0) > 0).length;
  const successRate = searches.length > 0 ? Math.round((successfulSearches / searches.length) * 100) : 0;
  
  // Find most frequent search type
  const typeCounts = searches.reduce((acc, search) => {
    acc[search.search_type] = (acc[search.search_type] || 0) + 1;
    return acc;
  }, {});
  
  const mostFrequentType = Object.entries(typeCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  // Calculate time statistics
  const timestamps = searches
    .map(s => new Date(s.timestamp))
    .filter(d => !isNaN(d.getTime()))
    .sort((a, b) => a - b);

  const earliest = timestamps[0] || null;
  const latest = timestamps[timestamps.length - 1] || null;
  
  // Calculate average searches per day
  let averagePerDay = 0;
  if (earliest && latest) {
    const daysDiff = Math.ceil((latest - earliest) / (1000 * 60 * 60 * 24)) || 1;
    averagePerDay = parseFloat((searches.length / daysDiff).toFixed(1));
  }

  return {
    total: searches.length,
    vendors,
    packages,
    avgResults,
    lastSearch: latest,
    totalResults,
    successRate,
    mostFrequentType,
    timeStats: {
      earliest,
      latest,
      averagePerDay
    }
  };
};

// Group searches by date for timeline visualization
export const groupSearchesByDate = (searches) => {
  if (!searches || !Array.isArray(searches)) return {};
  
  const grouped = {};
  
  searches.forEach(search => {
    try {
      const date = new Date(search.timestamp);
      if (isNaN(date.getTime())) return;
      
      const dateString = date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      
      if (!grouped[dateString]) {
        grouped[dateString] = {
          date: dateString,
          fullDate: date,
          searches: [],
          count: 0,
          totalResults: 0
        };
      }
      
      grouped[dateString].searches.push(search);
      grouped[dateString].count += 1;
      grouped[dateString].totalResults += (search.result_count || 0);
    } catch (error) {
      console.error('Error grouping search by date:', error);
    }
  });
  
  // Convert to array and sort by date
  return Object.values(grouped)
    .sort((a, b) => b.fullDate - a.fullDate);
};

// Get top searches with frequency count
export const getTopSearches = (searches, limit = 5) => {
  if (!searches || !Array.isArray(searches)) return [];
  
  const searchCounts = {};
  const searchDetails = {};
  
  searches.forEach(search => {
    const query = search.search_query?.trim();
    if (!query) return;
    
    if (!searchCounts[query]) {
      searchCounts[query] = 0;
      searchDetails[query] = {
        query,
        type: search.search_type,
        lastSearched: new Date(search.timestamp),
        totalResults: 0,
        parameters: search.parameters || {}
      };
    }
    
    searchCounts[query] += 1;
    searchDetails[query].totalResults += (search.result_count || 0);
    
    // Update last searched time if newer
    const currentDate = new Date(search.timestamp);
    if (currentDate > searchDetails[query].lastSearched) {
      searchDetails[query].lastSearched = currentDate;
    }
  });
  
  return Object.entries(searchCounts)
    .map(([query, count]) => ({
      query,
      count,
      ...searchDetails[query]
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

// Analyze search patterns and trends
export const analyzeSearchPatterns = (searches) => {
  if (!searches || searches.length < 2) {
    return {
      hasPatterns: false,
      patterns: []
    };
  }

  const patterns = [];
  
  // Group by hour of day
  const hourCounts = Array(24).fill(0);
  searches.forEach(search => {
    try {
      const hour = new Date(search.timestamp).getHours();
      hourCounts[hour]++;
    } catch (error) {
      // Skip invalid dates
    }
  });
  
  const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
  patterns.push({
    type: 'time_pattern',
    description: `Pencarian terbanyak pada jam ${peakHour}:00`,
    data: hourCounts
  });
  
  // Check for repeated searches
  const repeatedQueries = searches.reduce((acc, search) => {
    const query = search.search_query;
    if (!acc[query]) {
      acc[query] = { count: 0, lastSearched: null };
    }
    acc[query].count++;
    const searchDate = new Date(search.timestamp);
    if (!acc[query].lastSearched || searchDate > acc[query].lastSearched) {
      acc[query].lastSearched = searchDate;
    }
    return acc;
  }, {});
  
  const frequentQueries = Object.entries(repeatedQueries)
    .filter(([_, data]) => data.count > 1)
    .map(([query, data]) => ({
      query,
      frequency: data.count,
      lastSearched: data.lastSearched
    }))
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 3);
  
  if (frequentQueries.length > 0) {
    patterns.push({
      type: 'frequent_queries',
      description: 'Kata kunci yang sering dicari',
      data: frequentQueries
    });
  }
  
  return {
    hasPatterns: patterns.length > 0,
    patterns
  };
};

// Generate analytics report
export const generateAnalyticsReport = (searches, userInfo = {}) => {
  const stats = calculateSearchStats(searches);
  const groupedByDate = groupSearchesByDate(searches);
  const topSearches = getTopSearches(searches, 10);
  const patterns = analyzeSearchPatterns(searches);
  
  return {
    metadata: {
      generatedAt: new Date().toISOString(),
      reportPeriod: stats.timeStats.earliest && stats.timeStats.latest 
        ? `${stats.timeStats.earliest.toLocaleDateString('id-ID')} - ${stats.timeStats.latest.toLocaleDateString('id-ID')}`
        : 'N/A',
      totalSearches: searches.length
    },
    userInfo,
    summary: {
      totalSearches: stats.total,
      searchTypes: {
        vendor: stats.vendors,
        package: stats.packages
      },
      successRate: `${stats.successRate}%`,
      averageResults: stats.avgResults,
      totalResultsFound: stats.totalResults,
      searchFrequency: `${stats.timeStats.averagePerDay} pencarian/hari`
    },
    topSearches,
    timeline: groupedByDate.slice(0, 7), // Last 7 days
    patterns,
    recommendations: generateRecommendations(stats, topSearches, patterns)
  };
};

// Generate personalized recommendations based on analytics
export const generateRecommendations = (stats, topSearches, patterns) => {
  const recommendations = [];
  
  if (stats.total === 0) {
    recommendations.push({
      type: 'getting_started',
      title: 'Mulai Pencarian Pertama Anda',
      message: 'Coba cari vendor atau paket untuk mulai membangun riwayat pencarian.',
      priority: 'high'
    });
    return recommendations;
  }
  
  if (stats.successRate < 50) {
    recommendations.push({
      type: 'search_optimization',
      title: 'Optimalkan Kata Kunci Pencarian',
      message: `Tingkat keberhasilan pencarian Anda ${stats.successRate}%. Coba gunakan kata kunci yang lebih spesifik.`,
      priority: 'medium'
    });
  }
  
  if (stats.vendors === 0 && stats.packages > 0) {
    recommendations.push({
      type: 'try_new_feature',
      title: 'Coba Pencarian Vendor',
      message: 'Anda hanya mencari paket. Coba fitur pencarian vendor untuk analisis yang lebih lengkap.',
      priority: 'low'
    });
  }
  
  if (stats.packages === 0 && stats.vendors > 0) {
    recommendations.push({
      type: 'try_new_feature',
      title: 'Coba Pencarian Paket',
      message: 'Anda hanya mencari vendor. Coba fitur pencarian paket untuk menemukan tender nasional.',
      priority: 'low'
    });
  }
  
  if (topSearches.length > 0) {
    const mostSearched = topSearches[0];
    if (mostSearched.count >= 5) {
      recommendations.push({
        type: 'favorite_search',
        title: `"${mostSearched.query}" adalah pencarian favorit Anda`,
        message: `Anda telah mencari ini ${mostSearched.count} kali. Pertimbangkan untuk menyimpannya sebagai favorit.`,
        priority: 'low'
      });
    }
  }
  
  if (stats.timeStats.averagePerDay > 10) {
    recommendations.push({
      type: 'active_user',
      title: 'Anda Pengguna yang Sangat Aktif!',
      message: `Rata-rata ${stats.timeStats.averagePerDay} pencarian per hari. Pertahankan semangat pencarian Anda!`,
      priority: 'low'
    });
  }
  
  // Add patterns-based recommendations
  if (patterns.hasPatterns) {
    patterns.patterns.forEach(pattern => {
      if (pattern.type === 'time_pattern') {
        recommendations.push({
          type: 'time_optimization',
          title: 'Waktu Pencarian Optimal',
          message: `Pencarian Anda paling aktif pada jam ${pattern.description.split('jam ')[1]}.`,
          priority: 'low'
        });
      }
    });
  }
  
  return recommendations;
};

// Export analytics data to various formats
export const exportAnalyticsData = (searches, format = 'json') => {
  const report = generateAnalyticsReport(searches);
  
  switch (format.toLowerCase()) {
    case 'json':
      return {
        contentType: 'application/json',
        data: JSON.stringify(report, null, 2),
        filename: `analytics-report-${new Date().toISOString().split('T')[0]}.json`
      };
      
    case 'csv':
      const csvRows = [];
      
      // Header
      csvRows.push(['Timestamp', 'Type', 'Query', 'Results', 'Parameters']);
      
      // Data rows
      searches.forEach(search => {
        csvRows.push([
          search.timestamp,
          search.search_type,
          `"${search.search_query}"`,
          search.result_count,
          JSON.stringify(search.parameters || {})
        ]);
      });
      
      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      
      return {
        contentType: 'text/csv',
        data: csvContent,
        filename: `search-history-${new Date().toISOString().split('T')[0]}.csv`
      };
      
    case 'summary':
      const summaryRows = [];
      summaryRows.push(['Metric', 'Value']);
      summaryRows.push(['Total Searches', report.summary.totalSearches]);
      summaryRows.push(['Vendor Searches', report.summary.searchTypes.vendor]);
      summaryRows.push(['Package Searches', report.summary.searchTypes.package]);
      summaryRows.push(['Success Rate', report.summary.successRate]);
      summaryRows.push(['Average Results', report.summary.averageResults]);
      summaryRows.push(['Total Results Found', report.summary.totalResultsFound]);
      summaryRows.push(['Search Frequency', report.summary.searchFrequency]);
      
      const summaryContent = summaryRows.map(row => row.join(',')).join('\n');
      
      return {
        contentType: 'text/csv',
        data: summaryContent,
        filename: `analytics-summary-${new Date().toISOString().split('T')[0]}.csv`
      };
      
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
};

// Session tracking utilities
export const sessionTracker = {
  startSession: function() {
    const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const sessionData = {
      id: sessionId,
      startTime: new Date().toISOString(),
      pageViews: 0,
      searches: [],
      lastActivity: new Date().toISOString()
    };
    
    localStorage.setItem('current_session', JSON.stringify(sessionData));
    return sessionId;
  },
  
  trackPageView: function(pageUrl, userId = null) {
    let session = this.getCurrentSession();
    if (!session) {
      session = { id: this.startSession() };
    }
    
    session.pageViews = (session.pageViews || 0) + 1;
    session.lastActivity = new Date().toISOString();
    
    if (userId) {
      session.userId = userId;
    }
    
    // Save to localStorage
    const allSessions = JSON.parse(localStorage.getItem('user_sessions') || '[]');
    const existingIndex = allSessions.findIndex(s => s.id === session.id);
    
    if (existingIndex >= 0) {
      allSessions[existingIndex] = session;
    } else {
      allSessions.push(session);
    }
    
    localStorage.setItem('user_sessions', JSON.stringify(allSessions.slice(-50))); // Keep last 50 sessions
    localStorage.setItem('current_session', JSON.stringify(session));
    
    return session;
  },
  
  trackSearch: function(searchData) {
    let session = this.getCurrentSession();
    if (!session) {
      session = { id: this.startSession() };
    }
    
    session.searches = session.searches || [];
    session.searches.push({
      ...searchData,
      timestamp: new Date().toISOString()
    });
    
    session.lastActivity = new Date().toISOString();
    localStorage.setItem('current_session', JSON.stringify(session));
    
    return session;
  },
  
  getCurrentSession: function() {
    const sessionData = localStorage.getItem('current_session');
    return sessionData ? JSON.parse(sessionData) : null;
  },
  
  endSession: function() {
    const session = this.getCurrentSession();
    if (session) {
      session.endTime = new Date().toISOString();
      session.duration = new Date(session.endTime) - new Date(session.startTime);
      
      // Save to completed sessions
      const completedSessions = JSON.parse(localStorage.getItem('completed_sessions') || '[]');
      completedSessions.push(session);
      localStorage.setItem('completed_sessions', JSON.stringify(completedSessions.slice(-100))); // Keep last 100
      
      localStorage.removeItem('current_session');
    }
    return session;
  },
  
  getSessionStats: function() {
    const completedSessions = JSON.parse(localStorage.getItem('completed_sessions') || '[]');
    const currentSession = this.getCurrentSession();
    
    const allSessions = currentSession ? [...completedSessions, currentSession] : completedSessions;
    
    if (allSessions.length === 0) {
      return null;
    }
    
    const totalSearches = allSessions.reduce((sum, session) => sum + (session.searches?.length || 0), 0);
    const avgSearchesPerSession = totalSearches / allSessions.length;
    const avgSessionDuration = allSessions.reduce((sum, session) => {
      const duration = session.duration || (new Date() - new Date(session.startTime));
      return sum + duration;
    }, 0) / allSessions.length;
    
    return {
      totalSessions: allSessions.length,
      totalSearches,
      avgSearchesPerSession: parseFloat(avgSearchesPerSession.toFixed(2)),
      avgSessionDuration: parseFloat((avgSessionDuration / 60000).toFixed(2)), // in minutes
      currentSession: currentSession ? {
        id: currentSession.id,
        duration: parseFloat(((new Date() - new Date(currentSession.startTime)) / 60000).toFixed(2)),
        searches: currentSession.searches?.length || 0
      } : null
    };
  }
};

// Helper to track search in both analytics and session
export const trackSearchWithAnalytics = (analyticsContext, searchData) => {
  const { trackSearch } = analyticsContext;
  
  // Track in analytics
  if (trackSearch) {
    trackSearch(
      searchData.searchType,
      searchData.searchQuery,
      searchData.resultCount,
      searchData.parameters
    );
  }
  
  // Track in session
  sessionTracker.trackSearch({
    type: searchData.searchType,
    query: searchData.searchQuery,
    results: searchData.resultCount,
    parameters: searchData.parameters
  });
  
  // Track page view
  sessionTracker.trackPageView(window.location.pathname, searchData.userId);
};

// Tambahkan fungsi ini di bagian akhir file, sebelum export default

// Error tracking utility
export const trackError = (error, context = {}, severity = 'error') => {
  try {
    const errorData = {
      timestamp: new Date().toISOString(),
      message: error?.message || 'Unknown error',
      stack: error?.stack,
      name: error?.name,
      context: {
        ...context,
        url: window.location.href,
        userAgent: navigator.userAgent,
        screenResolution: `${window.screen.width}x${window.screen.height}`
      },
      severity,
      sessionId: sessionTracker.getCurrentSession()?.id
    };

    // Save to localStorage
    const errorHistory = JSON.parse(localStorage.getItem('error_history') || '[]');
    errorHistory.push(errorData);
    localStorage.setItem('error_history', JSON.stringify(errorHistory.slice(-100))); // Keep last 100 errors

    // Log to console
    console.error(`🚨 Error tracked (${severity}):`, errorData);

    // In production, you could send to error tracking service (Sentry, etc.)
    if (process.env.NODE_ENV === 'production') {
      // Example: Send to backend
      fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorData),
        keepalive: true // Send even if page is unloading
      }).catch(() => {
        // Silently fail if error tracking fails
      });
    }

    return errorData;
  } catch (trackingError) {
    console.error('Failed to track error:', trackingError);
    return null;
  }
};

// Get error statistics
export const getErrorStats = () => {
  try {
    const errorHistory = JSON.parse(localStorage.getItem('error_history') || '[]');
    
    if (errorHistory.length === 0) {
      return {
        total: 0,
        bySeverity: {},
        recentErrors: [],
        mostCommonError: null,
        errorRate: 0
      };
    }

    const bySeverity = errorHistory.reduce((acc, error) => {
      acc[error.severity] = (acc[error.severity] || 0) + 1;
      return acc;
    }, {});

    const errorMessages = errorHistory.reduce((acc, error) => {
      const msg = error.message.substring(0, 100); // First 100 chars
      acc[msg] = (acc[msg] || 0) + 1;
      return acc;
    }, {});

    const mostCommonError = Object.entries(errorMessages)
      .sort((a, b) => b[1] - a[1])[0] || null;

    // Calculate error rate (simplified - errors per day)
    const firstError = new Date(errorHistory[0].timestamp);
    const now = new Date();
    const daysDiff = Math.ceil((now - firstError) / (1000 * 60 * 60 * 24)) || 1;
    const errorRate = parseFloat((errorHistory.length / daysDiff).toFixed(2));

    return {
      total: errorHistory.length,
      bySeverity,
      recentErrors: errorHistory.slice(-10).reverse(),
      mostCommonError: mostCommonError ? {
        message: mostCommonError[0],
        count: mostCommonError[1]
      } : null,
      errorRate
    };
  } catch (error) {
    console.error('Failed to get error stats:', error);
    return {
      total: 0,
      bySeverity: {},
      recentErrors: [],
      mostCommonError: null,
      errorRate: 0
    };
  }
};

// Clear error history
export const clearErrorHistory = () => {
  localStorage.removeItem('error_history');
  console.log('Error history cleared');
};

// Track performance errors
export const trackPerformanceError = (metric, threshold, actualValue) => {
  return trackError(
    new Error(`Performance threshold exceeded: ${metric} = ${actualValue}ms (threshold: ${threshold}ms)`),
    {
      metric,
      threshold,
      actualValue,
      type: 'performance'
    },
    'warning'
  );
};

// Default export
export default {
  performanceMonitor,
  formatSearchQuery,
  calculateSearchStats,
  groupSearchesByDate,
  getTopSearches,
  analyzeSearchPatterns,
  generateAnalyticsReport,
  generateRecommendations,
  exportAnalyticsData,
  sessionTracker,
  trackSearchWithAnalytics
};