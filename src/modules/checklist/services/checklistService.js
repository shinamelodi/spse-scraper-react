// src/modules/checklist/services/checklistService.js

const STORAGE_KEY = 'procurement_checklist_progress';

class ChecklistService {
  constructor() {
    this.progress = this.loadFromLocal();
  }

  // Load dari localStorage
  loadFromLocal() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      console.error('Error loading checklist from localStorage:', error);
      return {};
    }
  }

  // Save ke localStorage
  saveToLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch (error) {
      console.error('Error saving checklist to localStorage:', error);
    }
  }

  // Get progress untuk package tertentu
  getProgress(packageId, role, module) {
    const key = `${role}_${module}_${packageId}`;
    return this.progress[key] || {
      packageId: packageId,
      packageName: '',
      role: role,
      module: module,
      items: {},
      createdAt: new Date().toISOString(),
      lastUpdated: null
    };
  }

  // Get all packages untuk role dan module
  getAllPackages(role, module) {
    const prefix = `${role}_${module}_`;
    const packages = [];
    
    Object.keys(this.progress).forEach(key => {
      if (key.startsWith(prefix)) {
        packages.push({
          id: this.progress[key].packageId,
          name: this.progress[key].packageName,
          lastUpdated: this.progress[key].lastUpdated,
          progress: this.calculatePercentage(this.progress[key])
        });
      }
    });
    
    return packages.sort((a, b) => {
      if (a.lastUpdated && b.lastUpdated) {
        return new Date(b.lastUpdated) - new Date(a.lastUpdated);
      }
      return 0;
    });
  }

  // Update atau create progress untuk package
  updatePackage(packageId, role, module, packageName) {
    const key = `${role}_${module}_${packageId}`;
    
    if (!this.progress[key]) {
      this.progress[key] = {
        packageId: packageId,
        packageName: packageName,
        role: role,
        module: module,
        items: {},
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      };
    } else {
      this.progress[key].packageName = packageName;
      this.progress[key].lastUpdated = new Date().toISOString();
    }
    
    this.saveToLocal();
    return this.progress[key];
  }

  // Update status item checklist
  updateItem(packageId, role, module, checklistId, status, notes = '', referenceLink = '') {
    const key = `${role}_${module}_${packageId}`;
    
    if (!this.progress[key]) {
      this.progress[key] = {
        packageId: packageId,
        packageName: '',
        role: role,
        module: module,
        items: {},
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      };
    }

    this.progress[key].items[checklistId] = {
      status: status, // 'pending', 'done', 'not_applicable'
      notes: notes,
      referenceLink: referenceLink,
      updatedAt: new Date().toISOString()
    };
    this.progress[key].lastUpdated = new Date().toISOString();
    
    this.saveToLocal();
    
    // Optional: sync ke backend
    this.syncToBackend(packageId, role, module);
    
    return this.progress[key];
  }

  // Get single item status
  getItemStatus(packageId, role, module, checklistId) {
    const progress = this.getProgress(packageId, role, module);
    return progress.items[checklistId] || {
      status: 'pending',
      notes: '',
      referenceLink: ''
    };
  }

  // Delete progress untuk package tertentu
  deleteProgress(packageId, role, module) {
    const key = `${role}_${module}_${packageId}`;
    if (this.progress[key]) {
      delete this.progress[key];
      this.saveToLocal();
      return true;
    }
    return false;
  }

  // Hitung persentase progress
  calculatePercentage(progress, totalItems = null) {
    if (!progress || !progress.items) return 0;
    
    // Jika totalItems tidak diberikan, hitung dari jumlah item yang ada
    let total = totalItems;
    if (!total) {
      total = Object.keys(progress.items).length;
    }
    
    if (total === 0) return 0;
    
    const doneCount = Object.values(progress.items).filter(
      item => item.status === 'done'
    ).length;
    
    return Math.round((doneCount / total) * 100);
  }

  // Hitung statistik checklist
  getStatistics(progress, templateItems) {
    const items = progress?.items || {};
    const total = templateItems.length;
    
    let done = 0;
    let notApplicable = 0;
    let pending = 0;
    
    templateItems.forEach(item => {
      const itemStatus = items[item.id];
      if (itemStatus?.status === 'done') {
        done++;
      } else if (itemStatus?.status === 'not_applicable') {
        notApplicable++;
      } else {
        pending++;
      }
    });
    
    return {
      total,
      done,
      notApplicable,
      pending,
      percentage: total > 0 ? Math.round((done / total) * 100) : 0
    };
  }

  // Export progress ke JSON
  exportProgress(packageId, role, module) {
    const progress = this.getProgress(packageId, role, module);
    const data = {
      exportDate: new Date().toISOString(),
      ...progress
    };
    return JSON.stringify(data, null, 2);
  }

  // Import progress dari JSON
  importProgress(jsonData) {
    try {
      const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
      const { packageId, role, module, packageName, items } = data;
      
      if (packageId && role && module) {
        const key = `${role}_${module}_${packageId}`;
        this.progress[key] = {
          packageId,
          packageName: packageName || '',
          role,
          module,
          items: items || {},
          createdAt: data.createdAt || new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        };
        this.saveToLocal();
        return { success: true, data: this.progress[key] };
      }
      return { success: false, error: 'Data tidak lengkap' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Clear all progress (reset)
  clearAllProgress() {
    this.progress = {};
    this.saveToLocal();
  }

  // Sync ke backend (future implementation)
  async syncToBackend(packageId, role, module) {
    try {
      const key = `${role}_${module}_${packageId}`;
      const data = this.progress[key];
      if (data && navigator.onLine) {
        // Uncomment ketika backend sudah siap
        // await api.post('/checklist/sync', data);
        console.log('Sync to backend would happen here');
      }
    } catch (error) {
      console.warn('Sync to backend failed:', error);
    }
  }
}

const checklistServiceInstance = new ChecklistService();
export default checklistServiceInstance;