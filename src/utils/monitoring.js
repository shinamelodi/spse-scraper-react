// utils/monitoring.js
import { useEffect } from 'react';

export const usePerformanceMonitoring = () => {
  useEffect(() => {
    if ('PerformanceObserver' in window) {
      // Monitor Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.startTime);
        // Send to analytics
        sendToAnalytics('performance', {
          metric: 'lcp',
          value: lastEntry.startTime
        });
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

      // Monitor First Input Delay
      const fidObserver = new PerformanceObserver((entryList) => {
        const entries = entryList.getEntries();
        entries.forEach(entry => {
          console.log('FID:', entry.processingStart - entry.startTime);
          sendToAnalytics('performance', {
            metric: 'fid',
            value: entry.processingStart - entry.startTime
          });
        });
      });
      fidObserver.observe({ type: 'first-input', buffered: true });

      return () => {
        lcpObserver.disconnect();
        fidObserver.disconnect();
      };
    }
  }, []);
};

export const sendToAnalytics = (eventType, data) => {
  // Send to your analytics service
  if (window.gtag) {
    window.gtag('event', eventType, data);
  }
  
  // Also log for debugging
  console.log(`[Analytics] ${eventType}:`, data);
};