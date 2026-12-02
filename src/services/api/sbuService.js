// src/services/api/sbuService.js
const BASE_URL = 'http://localhost:5000/api/lpjk/sbu';

export const sbuService = {
  async search(keyword, type = 'nama') {
    try {
      const response = await fetch(
        `${BASE_URL}/search?keyword=${encodeURIComponent(keyword)}&type=${type}`
      );
      return await response.json();
    } catch (error) {
      throw error;
    }
  },
  
  async getDetail(encodedId) {
    try {
      const response = await fetch(`${BASE_URL}/detail/${encodedId}`);
      return await response.json();
    } catch (error) {
      throw error;
    }
  },
  
  async exportCSV(keyword, type = 'nama') {
    try {
      const response = await fetch(
        `${BASE_URL}/export?keyword=${encodeURIComponent(keyword)}&type=${type}`
      );
      return response;
    } catch (error) {
      throw error;
    }
  },
  
  async batchSearch(keywords, type = 'nama', token) {
    try {
      const response = await fetch(`${BASE_URL}/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ keywords, type })
      });
      return await response.json();
    } catch (error) {
      throw error;
    }
  }
};