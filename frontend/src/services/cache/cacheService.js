// src/services/cache/cacheService.js
const CACHE_PREFIX = 'spse_';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const cacheService = {
  set: (key, data, duration = CACHE_DURATION) => {
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
        expires: Date.now() + duration
      };
      localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(cacheData));
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  },

  get: (key) => {
    try {
      const cached = localStorage.getItem(`${CACHE_PREFIX}${key}`);
      if (!cached) return null;
      
      const { data, expires } = JSON.parse(cached);
      
      if (Date.now() > expires) {
        this.remove(key);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Cache get error:', error);
      this.remove(key);
      return null;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return true;
    } catch (error) {
      console.error('Cache remove error:', error);
      return false;
    }
  },

  clear: () => {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (error) {
      console.error('Cache clear error:', error);
      return false;
    }
  }
};