// src/services/api/vendorService.js
import { apiClient } from './apiClient';

export const vendorService = {
  search: async (vendorName, tahun = '2026', mode = 'pu', limit = 10) => {
    return apiClient.get('/api/search/vendor', {
      vendor: vendorName,
      tahun,
      mode,
      limit
    });
  },

  exportCSV: async (vendorName, tahun = '2026', mode = 'pu') => {
    const params = new URLSearchParams({
      type: 'vendor',
      vendor: vendorName,
      tahun,
      mode
    });
    
    return `${apiClient.baseUrl}/api/export/csv?${params.toString()}`;
  },

  getDemoData: (vendorName, tahun = '2026') => {
    // Fallback data jika API down
    return {
      status: 'success',
      data: [
        {
          no: 1,
          kode_tender: `PU-${tahun}-001`,
          nama_paket: `Pembangunan Jalan Tol ${vendorName} Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName} Tbk`,
          nilai_pagu: `Rp 2.5 T`,
          tanggal: `15 Januari ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PU',
          satuan_kerja: 'Ditjen Bina Marga',
          url_detail: `https://spse.inaproc.id/pu/lelang/PU-${tahun}-001/pengumumanlelang`,
          url_pemenang: `https://spse.inaproc.id/pu/evaluasi/PU-${tahun}-001/pemenang`,
          confidence: 'demo',
          verifikasi_status: 'demo_data'
        }
      ],
      total: 1,
      vendor: vendorName,
      tahun,
      message: 'Demo data for testing'
    };
  }
};