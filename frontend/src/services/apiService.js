import axios from 'axios';
import { API_CONFIG } from '../utils/constants';

// Create axios instance with defaults
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    // Log request in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`📤 ${config.method.toUpperCase()} ${config.url}`, config.params || config.data);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`📥 ${response.status} ${response.config.url}`, response.data);
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Log error
    console.error('API Error:', {
      url: originalRequest?.url,
      method: originalRequest?.method,
      status: error.response?.status,
      message: error.message
    });
    
    // Retry logic for timeouts or network errors
    if (!originalRequest._retry && 
        (error.code === 'ECONNABORTED' || !error.response) && 
        API_CONFIG.RETRY_ATTEMPTS > 0) {
      
      originalRequest._retry = true;
      
      // Exponential backoff
      const delay = API_CONFIG.RETRY_DELAY * Math.pow(2, originalRequest._retryCount || 0);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return api(originalRequest);
    }
    
    return Promise.reject(error);
  }
);

// API Service methods
export const apiService = {
  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Search vendor
  searchVendor: async (vendor, tahun = '2026', mode = 'pupr', limit = 10) => {
    try {
      const response = await api.get('/api/search/vendor', {
        params: {
          vendor,
          tahun,
          mode,
          limit,
          fallback: 'true'
        }
      });
      
      if (response.data.status === 'success') {
        return response.data.data || [];
      } else {
        throw new Error(response.data.message || 'Search failed');
      }
    } catch (error) {
      throw error;
    }
  },
  
  // Search paket
  searchPaket: async (keyword, tahun = '2026', limit = 10) => {
    try {
      const response = await api.get('/api/search/paket', {
        params: {
          keyword,
          tahun,
          limit
        }
      });
      
      if (response.data.status === 'success') {
        return response.data.data || [];
      } else {
        throw new Error(response.data.message || 'Search failed');
      }
    } catch (error) {
      throw error;
    }
  },
  
  // Export CSV
  exportCSV: async (type, params) => {
    try {
      const response = await api.get('/api/export/csv', {
        params: {
          type,
          ...params
        },
        responseType: 'blob'
      });
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Get LPSE filters
  getLpseFilters: async () => {
    try {
      const response = await api.get('/api/lpse/filters');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Get supported years
  getSupportedYears: async () => {
    try {
      const response = await api.get('/api/years');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Debug endpoint
  debugSPSE: async (lpse = 'pu', tahun = '2026') => {
    try {
      const response = await api.get('/api/debug/spse', {
        params: { lpse, tahun }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Send analytics (optional)
  sendAnalytics: async (data) => {
    try {
      const response = await api.post('/api/analytics', data);
      return response.data;
    } catch (error) {
      // Don't throw error for analytics failures
      console.warn('Analytics failed:', error);
    }
  }
};

export default apiService;