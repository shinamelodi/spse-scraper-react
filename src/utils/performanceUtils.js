// src/utils/performanceUtils.js - Additional Performance Utilities

/**
 * Utility untuk optimasi performa React
 */

// Memoization helper
export const memoize = (fn) => {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

// Debounce helper untuk mengurangi frekuensi event
export const debounce = (func, wait, immediate = false) => {
  let timeout;
  return function executedFunction(...args) {
    const context = this;
    const later = () => {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  };
};

// Throttle helper untuk membatasi frekuensi eksekusi
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Lazy load images
export const lazyLoadImages = () => {
  const images = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        imageObserver.unobserve(img);
      }
    });
  });

  images.forEach(img => imageObserver.observe(img));
};

// Prefetch resources
export const prefetchResources = (urls) => {
  urls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    link.as = url.endsWith('.css') ? 'style' : 
               url.endsWith('.js') ? 'script' : 
               'fetch';
    document.head.appendChild(link);
  });
};

// Web Vitals monitoring
export const reportWebVitals = (onPerfEntry) => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

// Resource timing
export const getResourceTiming = () => {
  if (!window.performance || !window.performance.getEntriesByType) {
    return [];
  }

  const resources = performance.getEntriesByType('resource');
  return resources.map(resource => ({
    name: resource.name,
    duration: resource.duration,
    transferSize: resource.transferSize,
    initiatorType: resource.initiatorType,
    startTime: resource.startTime
  }));
};

// Memory usage monitoring
export const monitorMemory = () => {
  if (performance.memory) {
    const memory = performance.memory;
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      percentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100
    };
  }
  return null;
};

// Component render timing (HOC)
export const withPerformance = (Component, componentName = Component.name) => {
  return function WithPerformanceWrapper(props) {
    const renderId = performanceMonitor.start(`render_${componentName}`, {
      propsCount: Object.keys(props).length
    });

    try {
      const result = <Component {...props} />;
      performanceMonitor.end(`render_${componentName}`, renderId, {
        success: true
      });
      return result;
    } catch (error) {
      performanceMonitor.end(`render_${componentName}`, renderId, {
        error: error.message,
        success: false
      });
      throw error;
    }
  };
};

// Export semua utilities
export default {
  memoize,
  debounce,
  throttle,
  lazyLoadImages,
  prefetchResources,
  reportWebVitals,
  getResourceTiming,
  monitorMemory,
  withPerformance
};