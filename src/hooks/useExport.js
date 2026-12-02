// hooks/useExport.js
import { useCallback } from 'react';
import { useApi } from '../contexts/ApiContext';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../auth/AuthContext';

export const useExport = () => {
  const { exportData } = useApi();
  const { showSuccess, showError, showInfo } = useNotification();
  const { isAuthenticated } = useAuth();

  const exportToCSV = useCallback(async (type, params) => {
    try {
      if (!params || Object.keys(params).length === 0) {
        showError('Tidak ada data untuk diexport');
        return;
      }

      showInfo('Menyiapkan data untuk diexport...');

      await exportData(type, params);
      
      showSuccess('Data berhasil diexport ke CSV');

    } catch (error) {
      console.error('Export error:', error);
      showError(`Gagal export data: ${error.message}`);
    }
  }, [exportData, showSuccess, showError, showInfo]);

  const exportToExcel = useCallback(async (type, data, filename) => {
    try {
      if (!data || data.length === 0) {
        showError('Tidak ada data untuk diexport');
        return;
      }

      // In a real implementation, you would use a library like xlsx
      showInfo('Fitur export Excel akan segera hadir!');
      
    } catch (error) {
      console.error('Excel export error:', error);
      showError(`Gagal export ke Excel: ${error.message}`);
    }
  }, [showError, showInfo]);

  const printResults = useCallback(() => {
    try {
      window.print();
      showSuccess('Dokumen siap dicetak');
    } catch (error) {
      showError('Gagal mencetak dokumen');
    }
  }, [showSuccess, showError]);

  const saveSearch = useCallback(async (searchData) => {
    if (!isAuthenticated) {
      showError('Silakan login untuk menyimpan pencarian');
      return false;
    }

    try {
      // In a real implementation, save to backend
      const savedSearches = JSON.parse(localStorage.getItem('saved_searches') || '[]');
      savedSearches.push({
        ...searchData,
        id: Date.now(),
        savedAt: new Date().toISOString()
      });
      localStorage.setItem('saved_searches', JSON.stringify(savedSearches));
      
      showSuccess('Pencarian berhasil disimpan');
      return true;
    } catch (error) {
      showError('Gagal menyimpan pencarian');
      return false;
    }
  }, [isAuthenticated, showSuccess, showError]);

  return {
    exportToCSV,
    exportToExcel,
    printResults,
    saveSearch
  };
};