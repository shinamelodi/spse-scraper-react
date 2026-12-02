/**
 * Service untuk history pencarian
 */
const API_BASE = `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/history`;

export const historyService = {
  /**
   * Get search history
   */
  async getHistory(token, filters = {}) {
    const params = new URLSearchParams({
      page: filters.page || 1,
      limit: filters.limit || 20,
      days: filters.days || 30,
      ...(filters.type && filters.type !== 'all' && { type: filters.type })
    });

    const response = await fetch(`${API_BASE}/history?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.json();
  },

  /**
   * Get history statistics
   */
  async getStats(token) {
    const response = await fetch(`${API_BASE}/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.json();
  },

  /**
   * Delete a history item
   */
  async deleteHistory(token, historyId) {
    const response = await fetch(`${API_BASE}/history/${historyId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.json();
  },

  /**
   * Clear all history
   */
  async clearHistory(token) {
    const response = await fetch(`${API_BASE}/clear`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.json();
  },

  /**
   * Get history detail
   */
  async getHistoryDetail(token, historyId) {
    const response = await fetch(`${API_BASE}/history/${historyId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return response.json();
  }
};