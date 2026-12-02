import { useCallback } from 'react';
import { 
  trackSearch, 
  trackPageView, 
  trackExport, 
  trackError,
  trackPerformance
} from '../utils/analytics';

export const useAnalytics = () => {
  const trackSearchEvent = useCallback((searchType, params, resultsCount) => {
    trackSearch(searchType, params, resultsCount);
  }, []);

  const trackPageViewEvent = useCallback((pageName) => {
    trackPageView(pageName);
  }, []);

  const trackExportEvent = useCallback((exportType, dataCount) => {
    trackExport(exportType, dataCount);
  }, []);

  const trackErrorEvent = useCallback((error, context = {}) => {
    trackError(error, context);
  }, []);

  const trackPerformanceEvent = useCallback((metricName, value, meta = {}) => {
    trackPerformance(metricName, value, meta);
  }, []);

  return {
    trackSearch: trackSearchEvent,
    trackPageView: trackPageViewEvent,
    trackExport: trackExportEvent,
    trackError: trackErrorEvent,
    trackPerformance: trackPerformanceEvent
  };
};