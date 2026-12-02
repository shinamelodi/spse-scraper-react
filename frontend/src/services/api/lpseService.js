// src/services/api/lpseService.js
import { apiClient } from './apiClient';

export const lpseService = {
  getFilters: async () => {
    return apiClient.get('/api/lpse/filters');
  },

  getYears: async () => {
    return apiClient.get('/api/years');
  },

  getLPSEList: async () => {
    return apiClient.get('/api/lpse/filters');
  },

  getDemoFilters: () => {
    return {
      status: 'success',
      kategori: ['kementerian', 'pemerintah_provinsi', 'nasional'],
      provinsi: ['DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Nasional'],
      total_lpse: 8,
      working_lpse: ['pu', 'kemenkeu', 'kemenperin', 'pertanian', 'jabarprov', 'nasional', 'jatengprov', 'jatimprov'],
      supported_years: ['2023', '2024', '2025', '2026'],
      lpse_list: [
        { kode: 'pu', nama: 'Kementerian PU', kategori: 'kementerian', provinsi: 'DKI Jakarta' },
        { kode: 'kemenkeu', nama: 'Kementerian Keuangan', kategori: 'kementerian', provinsi: 'DKI Jakarta' },
        { kode: 'kemenperin', nama: 'Kementerian Perindustrian', kategori: 'kementerian', provinsi: 'DKI Jakarta' },
        { kode: 'pertanian', nama: 'Kementerian Pertanian', kategori: 'kementerian', provinsi: 'DKI Jakarta' },
        { kode: 'jabarprov', nama: 'Pemerintah Provinsi Jawa Barat', kategori: 'pemerintah_provinsi', provinsi: 'Jawa Barat' },
        { kode: 'nasional', nama: 'SPSE Nasional', kategori: 'nasional', provinsi: 'Nasional' },
        { kode: 'jatengprov', nama: 'Pemerintah Provinsi Jawa Tengah', kategori: 'pemerintah_provinsi', provinsi: 'Jawa Tengah' },
        { kode: 'jatimprov', nama: 'Pemerintah Provinsi Jawa Timur', kategori: 'pemerintah_provinsi', provinsi: 'Jawa Timur' }
      ]
    };
  }
};