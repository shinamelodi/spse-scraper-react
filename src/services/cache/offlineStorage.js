// src/services/cache/offlineStorage.js
class OfflineStorage {
  constructor() {
    this.dbName = 'spse_offline_db';
    this.version = 2;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Store untuk saved searches
        if (!db.objectStoreNames.contains('searches')) {
          const store = db.createObjectStore('searches', { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('type', 'type', { unique: false });
        }

        // Store untuk hasil pencarian
        if (!db.objectStoreNames.contains('results')) {
          const store = db.createObjectStore('results', { keyPath: 'id' });
          store.createIndex('searchId', 'searchId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Store untuk favorites
        if (!db.objectStoreNames.contains('favorites')) {
          const store = db.createObjectStore('favorites', { keyPath: 'id' });
          store.createIndex('type', 'type', { unique: false });
        }

        // Store untuk analytics
        if (!db.objectStoreNames.contains('analytics')) {
          db.createObjectStore('analytics', { keyPath: 'id' });
        }
      };
    });
  }

  async saveSearch(searchData) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['searches'], 'readwrite');
      const store = transaction.objectStore('searches');
      
      const searchWithMeta = {
        ...searchData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        isOffline: true
      };

      const request = store.add(searchWithMeta);

      request.onsuccess = () => resolve(searchWithMeta);
      request.onerror = () => reject(request.error);
    });
  }

  async getSavedSearches(limit = 20) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['searches'], 'readonly');
      const store = transaction.objectStore('searches');
      const index = store.index('timestamp');
      const request = index.openCursor(null, 'prev');

      const searches = [];
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor && searches.length < limit) {
          searches.push(cursor.value);
          cursor.continue();
        } else {
          resolve(searches);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async saveSearchResults(searchId, results) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['results'], 'readwrite');
      const store = transaction.objectStore('results');

      const savePromises = results.map((result, index) => {
        const resultWithMeta = {
          ...result,
          id: `${searchId}-${index}`,
          searchId,
          timestamp: new Date().toISOString()
        };

        return new Promise((res, rej) => {
          const request = store.add(resultWithMeta);
          request.onsuccess = () => res(resultWithMeta);
          request.onerror = () => rej(request.error);
        });
      });

      Promise.all(savePromises)
        .then(resolve)
        .catch(reject);
    });
  }

  async getSearchResults(searchId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['results'], 'readonly');
      const store = transaction.objectStore('results');
      const index = store.index('searchId');
      const request = index.getAll(searchId);

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async syncToServer() {
    if (!navigator.onLine) return { synced: 0, failed: 0 };

    const searches = await this.getSavedSearches(50);
    let synced = 0;
    let failed = 0;

    for (const search of searches) {
      try {
        // Kirim ke server
        const response = await fetch('/api/sync/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(search)
        });

        if (response.ok) {
          // Hapus dari offline storage setelah sync berhasil
          await this.deleteSearch(search.id);
          synced++;
        } else {
          failed++;
        }
      } catch (error) {
        failed++;
        console.error('Sync error:', error);
      }
    }

    return { synced, failed };
  }

  async deleteSearch(searchId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['searches'], 'readwrite');
      const store = transaction.objectStore('searches');
      const request = store.delete(searchId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getStorageStats() {
    if (!this.db) await this.init();

    const counts = await Promise.all([
      this.getCount('searches'),
      this.getCount('results'),
      this.getCount('favorites')
    ]);

    return {
      searches: counts[0],
      results: counts[1],
      favorites: counts[2],
      totalSize: await this.estimateSize()
    };
  }

  async getCount(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.count();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async estimateSize() {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        used: estimate.usage,
        quota: estimate.quota,
        percentage: (estimate.usage / estimate.quota * 100).toFixed(2)
      };
    }
    return null;
  }

  async clearOldData(daysToKeep = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysToKeep);

    const searches = await this.getSavedSearches(1000);
    const oldSearches = searches.filter(s => new Date(s.timestamp) < cutoff);

    for (const search of oldSearches) {
      await this.deleteSearch(search.id);
    }

    return oldSearches.length;
  }
}

export const offlineStorage = new OfflineStorage();