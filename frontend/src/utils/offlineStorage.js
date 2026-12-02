// utils/offlineStorage.js
export class OfflineStorage {
  static async saveSearchResults(query, results) {
    const searches = JSON.parse(localStorage.getItem('offline_searches') || '[]');
    searches.unshift({ query, results, timestamp: Date.now() });
    localStorage.setItem('offline_searches', JSON.stringify(searches.slice(0, 50)));
  }
}