/**
 * Constants untuk performance optimization
 */

// Cache TTL constants
export const CACHE_TTL = {
  SHORT: 60 * 1000,    // 1 minute
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 30 * 60 * 1000, // 30 minutes
  SESSION: 24 * 60 * 60 * 1000 // 24 hours
};

// Debounce delays
export const DEBOUNCE_DELAY = {
  SEARCH_INPUT: 300,   // 300ms untuk input search
  BUTTON_CLICK: 1000,  // 1 second untuk prevent double click
  API_CALL: 500,       // 500ms antara API calls
  RESIZE: 250          // 250ms untuk resize events
};

// Performance thresholds
export const PERFORMANCE_THRESHOLDS = {
  MAX_API_RETRIES: 3,
  MAX_RENDER_TIME: 16, // 60 FPS = 16ms per frame
  MAX_MEMORY_MB: 300,
  MIN_FPS: 50
};

// Batch sizes untuk pagination dan virtualization
export const BATCH_SIZES = {
  TABLE_ROWS: 50,
  SEARCH_RESULTS: 25,
  LIST_ITEMS: 100,
  CHART_POINTS: 1000
};

// Feature flags untuk progressive enhancement
export const FEATURE_FLAGS = {
  USE_WEB_WORKERS: false, // Enable untuk heavy computations
  USE_VIRTUAL_SCROLL: true,
  USE_IMAGE_LAZY_LOADING: true,
  USE_DATA_CACHING: true,
  USE_REQUEST_DEBOUNCING: true,
  USE_PERFORMANCE_MONITOR: process.env.NODE_ENV === 'development'
};