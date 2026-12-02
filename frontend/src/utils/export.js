// src/utils/export.js
/**
 * Export Utilities
 * Helper functions for exporting data to various formats
 */

// Export to CSV
export const exportToCSV = (data, filename) => {
  return new Promise((resolve, reject) => {
    try {
      if (!data || data.length === 0) {
        throw new Error('No data to export');
      }

      // Convert data to CSV
      const headers = Object.keys(data[0]);
      const csvRows = [];
      
      // Add headers
      csvRows.push(headers.join(','));
      
      // Add data rows
      data.forEach(row => {
        const values = headers.map(header => {
          let value = row[header] || '';
          
          // Handle special characters and quotes
          if (typeof value === 'string') {
            value = value.replace(/"/g, '""');
            if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
              value = `"${value}"`;
            }
          }
          
          return String(value);
        });
        
        csvRows.push(values.join(','));
      });
      
      const csvContent = csvRows.join('\n');
      const bom = '\uFEFF'; // UTF-8 BOM for Excel compatibility
      const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      resolve({ success: true, count: data.length, filename: link.download });
    } catch (error) {
      console.error('Export error:', error);
      reject(error);
    }
  });
};

// Export to JSON
export const exportToJSON = (data, filename) => {
  return new Promise((resolve, reject) => {
    try {
      const jsonContent = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename.endsWith('.json') ? filename : `${filename}.json`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      resolve({ success: true, count: data.length, filename: link.download });
    } catch (error) {
      reject(error);
    }
  });
};

// Export to Excel (using CSV with .xls extension)
export const exportToExcel = (data, filename) => {
  const excelFilename = filename.endsWith('.xls') ? filename : 
                       filename.endsWith('.csv') ? filename.replace('.csv', '.xls') : 
                       `${filename}.xls`;
  return exportToCSV(data, excelFilename);
};

// Format data for export based on SearchResults.jsx structure
export const formatExportData = (data, type = 'vendor', searchType = 'vendor') => {
  if (!data || data.length === 0) return [];
  
  if (type === 'vendor' || searchType === 'vendor') {
    return data.map(item => ({
      'No': item.no || '',
      'Kode Tender': item.kode_tender || '',
      'Nama Paket': item.nama_paket || '',
      'Rekanan/Pemenang': item.nama_pemenang || item.rekanan || item.vendor || '',
      'Nilai Pagu': item.nilai_pagu || item.pagu || 'Tidak tersedia',
      'Tanggal': item.tanggal || item.tahun || '',
      'Tahun': item.tahun || '',
      'LPSE': item.lpse_nama || item.lpse || '',
      'Satuan Kerja': item.satuan_kerja || '',
      'Confidence': item.confidence || 'medium',
      'Status': item.verifikasi_status || '',
      'URL Detail': item.url_detail || '',
      'URL Pemenang': item.url_pemenang || '',
      'Metode Pengadaan': item.metode_pengadaan || '',
      'Lokasi': item.lokasi || '',
      'Jenis Pengadaan': item.jenis_pengadaan || ''
    }));
  } else {
    // For package search
    return data.map(item => ({
      'No': item.no || '',
      'Kode Tender': item.kode_tender || '',
      'Nama Paket': item.nama_paket || '',
      'Nilai Pagu': item.nilai_pagu || item.pagu || 'Tidak tersedia',
      'Tanggal': item.tanggal || item.tahun || '',
      'Tahun': item.tahun || '',
      'LPSE': item.lpse_nama || item.lpse || '',
      'Satuan Kerja': item.satuan_kerja || '',
      'Metode Pengadaan': item.metode_pengadaan || '',
      'URL Detail': item.url_detail || '',
      'Confidence': item.confidence || 'medium',
      'Status Pengadaan': item.status || ''
    }));
  }
};

// Generate filename based on search parameters
export const generateExportFilename = (searchType, filters = {}) => {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
  
  if (searchType === 'vendor') {
    const vendorName = filters.vendor ? filters.vendor.replace(/[^a-zA-Z0-9]/g, '_') : 'vendor';
    const mode = filters.mode || 'nasional';
    const tahun = filters.tahun || '2026';
    return `rekanan-${vendorName}-${mode}-${tahun}-${dateStr}_${timeStr}`;
  } else {
    const keyword = filters.keyword ? filters.keyword.replace(/[^a-zA-Z0-9]/g, '_') : 'paket';
    const tahun = filters.tahun || '2026';
    return `paket-${keyword}-${tahun}-${dateStr}_${timeStr}`;
  }
};

// Batch export with progress tracking
export const batchExport = async (data, format = 'csv', onProgress = null) => {
  try {
    const total = data.length;
    let processed = 0;
    
    // Simulate progress for large datasets
    if (onProgress && total > 100) {
      const batchSize = Math.ceil(total / 10);
      for (let i = 0; i < total; i += batchSize) {
        const batch = data.slice(i, i + batchSize);
        processed += batch.length;
        onProgress(processed / total * 100);
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulate processing
      }
    }
    
    // Perform actual export
    const filename = generateExportFilename('batch', {});
    let result;
    
    switch (format.toLowerCase()) {
      case 'json':
        result = await exportToJSON(data, filename);
        break;
      case 'excel':
      case 'xls':
        result = await exportToExcel(data, filename);
        break;
      case 'csv':
      default:
        result = await exportToCSV(data, filename);
    }
    
    if (onProgress) onProgress(100);
    return result;
    
  } catch (error) {
    throw error;
  }
};

// Export selected items only
export const exportSelectedItems = (allData, selectedIds, format = 'csv', searchType = 'vendor') => {
  const itemsToExport = allData.filter(item => {
    const itemId = item.kode_tender || item.id;
    return selectedIds.includes(itemId);
  });
  
  if (itemsToExport.length === 0) {
    throw new Error('No items selected for export');
  }
  
  const formattedData = formatExportData(itemsToExport, 'vendor', searchType);
  const filename = generateExportFilename(searchType, { 
    vendor: itemsToExport[0]?.vendor || 'selected',
    tahun: itemsToExport[0]?.tahun || '2026'
  });
  
  switch (format.toLowerCase()) {
    case 'json':
      return exportToJSON(formattedData, filename);
    case 'excel':
    case 'xls':
      return exportToExcel(formattedData, filename);
    case 'csv':
    default:
      return exportToCSV(formattedData, filename);
  }
};

// Download file from URL (for server-side exports)
export const downloadFileFromUrl = (url, filename) => {
  return new Promise((resolve, reject) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};

// Validate export data
export const validateExportData = (data) => {
  if (!Array.isArray(data)) {
    return { valid: false, error: 'Data must be an array' };
  }
  
  if (data.length === 0) {
    return { valid: false, error: 'No data to export' };
  }
  
  // Check if all items have required fields
  const sample = data[0];
  if (!sample || typeof sample !== 'object') {
    return { valid: false, error: 'Invalid data format' };
  }
  
  return { valid: true, count: data.length };
};

// Helper to handle paginated export
export const exportPaginatedData = async (
  getDataFunction, 
  totalItems, 
  pageSize = 100, 
  format = 'csv',
  searchParams = {}
) => {
  const allData = [];
  const totalPages = Math.ceil(totalItems / pageSize);
  
  for (let page = 1; page <= totalPages; page++) {
    const data = await getDataFunction(page, pageSize, searchParams);
    allData.push(...data);
    
    // Update progress if callback provided
    if (searchParams.onProgress) {
      searchParams.onProgress((page / totalPages) * 100);
    }
  }
  
  return batchExport(allData, format, searchParams.onProgress);
};

export default {
  exportToCSV,
  exportToJSON,
  exportToExcel,
  formatExportData,
  generateExportFilename,
  batchExport,
  exportSelectedItems,
  downloadFileFromUrl,
  validateExportData,
  exportPaginatedData
};