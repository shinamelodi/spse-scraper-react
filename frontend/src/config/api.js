// Konfigurasi API untuk SPSE React App
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  TIMEOUT: 30000,
  ENDPOINTS: {
    SEARCH_VENDOR: '/api/search/vendor',
    SEARCH_TENDER: '/api/search/tender',
    GET_LPSE_LIST: '/api/lpse/list',
    HEALTH_CHECK: '/health',
    EXPORT_CSV: '/api/export/csv'
  }
};

// Helper untuk membuat request
export const apiRequest = async (endpoint, params = {}, method = 'GET') => {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  const config = {
    method,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  };

  if (method === 'GET') {
    config.params = params;
  } else {
    config.data = params;
  }

  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error('API Request Failed:', error);
    throw error;
  }
};