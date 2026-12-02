// src/services/api/packageService.js
import { apiClient } from './apiClient';

export const packageService = {
  search: async (keyword, tahun = '2026', limit = 10) => {
    return apiClient.get('/api/search/paket', {
      keyword,
      tahun,
      limit
    });
  },

  exportCSV: async (keyword, tahun = '2026') => {
    const params = new URLSearchParams({
      type: 'paket',
      keyword,
      tahun
    });
    
    return `${apiClient.baseUrl}/api/export/csv?${params.toString()}`;
  },

  getDemoData: (keyword, tahun = '2026') => {
    return {
      status: 'success',
      data: [
        {
          no: 1,
          kode_tender: `PU-${tahun}-002`,
          nama_paket: `Pembangunan ${keyword} Nasional Tahun ${tahun}`,
          nilai_pagu: `Rp 500 M`,
          tanggal: `20 Februari ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PU',
          satuan_kerja: 'Ditjen Cipta Karya',
          url_detail: `https://spse.inaproc.id/pu/lelang/PU-${tahun}-002/pengumumanlelang`,
          confidence: 'demo'
        }
      ],
      total: 1,
      keyword,
      tahun,
      message: 'Demo data for testing'
    };
  }
};