import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000'; // Backend Flask

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  }
});

export const searchVendor = async (vendorName, tahun = '2025', searchType = 'nasional') => {
  try {
    let response;
    
    if (searchType === 'nasional') {
      response = await api.get(`/api/vendor_nasional/${encodeURIComponent(vendorName)}`, {
        params: { tahun, limit: 20 }
      });
    } else {
      response = await api.get(`/api/vendor/${encodeURIComponent(vendorName)}`, {
        params: { tahun, limit: 20 }
      });
    }
    
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const searchPaket = async (keyword, tahun = '2025', limit = 25) => {
  try {
    const response = await api.get('/api/cari', {
      params: { keyword, tahun, limit }
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const searchNasional = async (keyword, tahun, kategori, provinsi, limit = 5) => {
  try {
    const response = await api.get('/api/nasional', {
      params: { keyword, tahun, kategori, provinsi, limit }
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const getLpseList = async () => {
  try {
    const response = await api.get('/lpse');
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export default api;