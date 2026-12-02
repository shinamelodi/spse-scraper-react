// src/reportWebVitals.js (DIPERBAIKI - tanpa web-vitals)
const reportWebVitals = (onPerfEntry) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    }).catch(error => {
      console.warn('web-vitals not available:', error);
      // Fallback to basic performance measurement
      if (window.performance && window.performance.timing) {
        const perf = window.performance.timing;
        const loadTime = perf.loadEventEnd - perf.navigationStart;
        console.log('Page load time:', loadTime, 'ms');
        
        if (onPerfEntry) {
          onPerfEntry({
            name: 'load',
            value: loadTime,
            rating: loadTime < 1000 ? 'good' : loadTime < 3000 ? 'needs-improvement' : 'poor'
          });
        }
      }
    });
  }
};

export default reportWebVitals;