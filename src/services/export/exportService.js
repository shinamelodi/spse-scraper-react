// src/services/export/exportService.js
export const exportService = {
  toCSV: (data, filename = 'export.csv') => {
    if (!data || data.length === 0) {
      console.error('No data to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const cell = row[header];
          return typeof cell === 'string' ? `"${cell.replace(/"/g, '""')}"` : cell;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  },

  toExcel: async (data, filename = 'export.xlsx') => {
    // Jika ada library xlsx, bisa diimplementasikan
    console.log('Excel export would generate file:', filename, 'with', data.length, 'rows');
    return new Promise(resolve => {
      setTimeout(() => resolve({ success: true, filename }), 1000);
    });
  },

  formatDataForExport: (results, type = 'vendor') => {
    if (!results || results.length === 0) return [];
    
    if (type === 'vendor') {
      return results.map(item => ({
        'No': item.no || '',
        'Kode Tender': item.kode_tender || '',
        'Nama Paket': item.nama_paket || '',
        'Pemenang/Vendor': item.nama_pemenang || item.vendor || '',
        'Nilai Pagu': item.nilai_pagu || item.pagu || '',
        'Tanggal': item.tanggal || '',
        'Tahun': item.tahun || '',
        'LPSE': item.lpse_nama || item.lpse || '',
        'Satuan Kerja': item.satuan_kerja || '',
        'URL Detail': item.url_detail || '',
        'Confidence': item.confidence || ''
      }));
    } else {
      return results.map(item => ({
        'No': item.no || '',
        'Kode Tender': item.kode_tender || '',
        'Nama Paket': item.nama_paket || '',
        'Nilai Pagu': item.nilai_pagu || item.pagu || '',
        'Tanggal': item.tanggal || '',
        'Tahun': item.tahun || '',
        'LPSE': item.lpse_nama || item.lpse || '',
        'Satuan Kerja': item.satuan_kerja || '',
        'URL Detail': item.url_detail || '',
        'Confidence': item.confidence || ''
      }));
    }
  }
};