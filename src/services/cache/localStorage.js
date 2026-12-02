// src/services/cache/localStorage.js
export const cacheService = {
  set(key, data, ttl = 3600000) { // 1 hour default
    const cacheItem = {
      data,
      timestamp: Date.now(),
      ttl
    };
    localStorage.setItem(key, JSON.stringify(cacheItem));
  },
  
  get(key) {
    const item = localStorage.getItem(key);
    if (!item) return null;
    
    const { data, timestamp, ttl } = JSON.parse(item);
    
    if (Date.now() - timestamp > ttl) {
      localStorage.removeItem(key);
      return null;
    }
    
    return data;
  },
  
  clearByPattern(pattern) {
    Object.keys(localStorage).forEach(key => {
      if (key.includes(pattern)) {
        localStorage.removeItem(key);
      }
    });
  }
};