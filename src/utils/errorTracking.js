// src/utils/errorTracking.js
export const errorTracker = {
  capture(error, context = {}) {
    // Log ke console untuk development
    if (process.env.NODE_ENV === 'development') {
      console.error('Captured Error:', error, context);
    }
    
    // Send to backend untuk production
    if (process.env.NODE_ENV === 'production') {
      fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: error.message,
          stack: error.stack,
          context,
          url: window.location.href,
          timestamp: new Date().toISOString()
        })
      }).catch(() => {
        // Fallback jika gagal
      });
    }
  }
};