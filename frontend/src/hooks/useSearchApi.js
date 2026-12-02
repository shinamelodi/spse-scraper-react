import React, { useState, useCallback } from 'react';
import { useNotification } from '../contexts/NotificationContext';

export const useSearchApi = () => {
  const [loading, setLoading] = useState(false);
  const { addNotification } = useNotification();

  const performSearch = useCallback(async (params) => {
    try {
      setLoading(true);
      const { searchType, vendor, tahun, mode, limit, keyword } = params;
      
      let url;
      if (searchType === 'vendor') {
        url = `http://localhost:5000/api/search/vendor?vendor=${encodeURIComponent(vendor)}&tahun=${tahun}&mode=${mode || 'nasional'}&limit=${limit || 10}`;
      } else {
        url = `http://localhost:5000/api/search/paket?keyword=${encodeURIComponent(keyword)}&tahun=${tahun}&limit=${limit || 10}`;
      }

      console.log('Search URL:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.status === 'success') {
        console.log('Search successful, results:', data.data.length);
        return data.data;
      } else {
        throw new Error(data.message || 'Search failed');
      }
    } catch (error) {
      console.error('Search API error:', error);
      addNotification({
        type: 'warning',
        message: 'Menggunakan data demo (backend mungkin offline)'
      });
      
      // Return demo data berdasarkan mode
      if (params.searchType === 'vendor') {
        return generateDemoVendorData(params.vendor, params.tahun, params.mode);
      } else {
        return generateDemoPackageData(params.keyword, params.tahun, params.mode);
      }
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  const exportData = useCallback(async (type, params) => {
    try {
      console.log('Exporting data:', { type, params });
      
      let url = `http://localhost:5000/api/export/csv?type=${type}`;
      
      if (type === 'vendor') {
        url += `&vendor=${encodeURIComponent(params.vendor || 'vendor')}`;
        url += `&tahun=${params.tahun || '2026'}`;
        url += `&mode=${params.mode || 'nasional'}`;
      } else {
        url += `&keyword=${encodeURIComponent(params.keyword || 'paket')}`;
        url += `&tahun=${params.tahun || '2026'}`;
      }

      console.log('Export URL:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Export failed: ${response.status}`);
      }
      
      const blob = await response.blob();
      const urlBlob = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      link.download = `${type}-export-${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(urlBlob);
      
      addNotification({
        type: 'success',
        message: 'Data berhasil diexport ke CSV'
      });
      
      return true;
    } catch (error) {
      console.error('Export error:', error);
      addNotification({
        type: 'error',
        message: 'Gagal export data. Pastikan backend berjalan.'
      });
      
      throw error;
    }
  }, [addNotification]);

  return {
    performSearch,
    exportData,
    loading
  };
};

// Helper functions for demo data
const generateDemoVendorData = (vendorName, tahun = '2026', mode = 'nasional') => {
  const demoData = [];
  
  // Tentukan LPSE berdasarkan mode
  let lpseList = [];
  
  switch(mode) {
    case 'pu':
      lpseList = [{ kode: 'pu', nama: 'Kementerian PU' }];
      break;
    case 'kementerian':
      lpseList = [
        { kode: 'pu', nama: 'Kementerian PU' },
        { kode: 'kemenkeu', nama: 'Kementerian Keuangan' },
        { kode: 'kemenperin', nama: 'Kementerian Perindustrian' },
        { kode: 'pertanian', nama: 'Kementerian Pertanian' }
      ];
      break;
    case 'provinsi_jawa':
      lpseList = [
        { kode: 'jabarprov', nama: 'Pemerintah Provinsi Jawa Barat' },
        { kode: 'jatengprov', nama: 'Pemerintah Provinsi Jawa Tengah' },
        { kode: 'jatimprov', nama: 'Pemerintah Provinsi Jawa Timur' }
      ];
      break;
    case 'nasional':
    default:
      lpseList = [
        { kode: 'pu', nama: 'Kementerian PU' },
        { kode: 'kemenkeu', nama: 'Kementerian Keuangan' },
        { kode: 'kemenperin', nama: 'Kementerian Perindustrian' },
        { kode: 'pertanian', nama: 'Kementerian Pertanian' },
        { kode: 'jabarprov', nama: 'Pemerintah Provinsi Jawa Barat' },
        { kode: 'nasional', nama: 'SPSE Nasional' },
        { kode: 'jatengprov', nama: 'Pemerintah Provinsi Jawa Tengah' },
        { kode: 'jatimprov', nama: 'Pemerintah Provinsi Jawa Timur' }
      ];
  }
  
  // Generate data berdasarkan jumlah LPSE
  const dataCount = mode === 'pu' ? 3 : mode === 'provinsi_jawa' ? 6 : 8;
  
  for (let i = 0; i < dataCount; i++) {
    const lpse = lpseList[i % lpseList.length];
    const nilai = 50 + Math.floor(Math.random() * 950);
    const proyekType = getProyekTypeByLPSE(lpse.kode);
    
    demoData.push({
      no: i + 1,
      kode_tender: `${lpse.kode.toUpperCase()}-${tahun}-${String(i+1).padStart(3, '0')}`,
      nama_paket: `Proyek ${vendorName} ${proyekType} ${tahun} - ${i+1}`,
      nama_pemenang: vendorName,
      nilai_pagu: `Rp ${nilai} M`,
      tanggal: `${i+15} ${getMonthByLPSE(lpse.kode)} ${tahun}`,
      tahun: tahun,
      lpse: lpse.kode,
      lpse_nama: lpse.nama,
      satuan_kerja: getSatuanKerjaByLPSE(lpse.kode),
      url_detail: `https://spse.inaproc.id/${lpse.kode}/lelang/${lpse.kode.toUpperCase()}-${tahun}-${String(i+1).padStart(3, '0')}/pengumumanlelang`,
      url_pemenang: `https://spse.inaproc.id/${lpse.kode}/evaluasi/${lpse.kode.toUpperCase()}-${tahun}-${String(i+1).padStart(3, '0')}/pemenang`,
      confidence: 'demo',
      vendor: vendorName,
      search_mode: mode,
      kategori: getKategoriByLPSE(lpse.kode)
    });
  }
  
  return demoData;
};

const generateDemoPackageData = (keyword, tahun = '2026', mode = 'nasional') => {
  const demoData = [];
  
  // Tentukan LPSE berdasarkan mode
  let lpseList = [];
  
  switch(mode) {
    case 'pu':
      lpseList = [{ kode: 'pu', nama: 'Kementerian PU' }];
      break;
    case 'kementerian':
      lpseList = [
        { kode: 'pu', nama: 'Kementerian PU' },
        { kode: 'kemenkeu', nama: 'Kementerian Keuangan' },
        { kode: 'kemenperin', nama: 'Kementerian Perindustrian' },
        { kode: 'pertanian', nama: 'Kementerian Pertanian' }
      ];
      break;
    case 'provinsi_jawa':
      lpseList = [
        { kode: 'jabarprov', nama: 'Pemerintah Provinsi Jawa Barat' },
        { kode: 'jatengprov', nama: 'Pemerintah Provinsi Jawa Tengah' },
        { kode: 'jatimprov', nama: 'Pemerintah Provinsi Jawa Timur' }
      ];
      break;
    case 'nasional':
    default:
      lpseList = [
        { kode: 'pu', nama: 'Kementerian PU' },
        { kode: 'kemenkeu', nama: 'Kementerian Keuangan' },
        { kode: 'kemenperin', nama: 'Kementerian Perindustrian' },
        { kode: 'pertanian', nama: 'Kementerian Pertanian' },
        { kode: 'jabarprov', nama: 'Pemerintah Provinsi Jawa Barat' },
        { kode: 'nasional', nama: 'SPSE Nasional' }
      ];
  }
  
  // Generate data berdasarkan jumlah LPSE
  const dataCount = mode === 'pu' ? 3 : mode === 'provinsi_jawa' ? 6 : 8;
  
  for (let i = 0; i < dataCount; i++) {
    const lpse = lpseList[i % lpseList.length];
    const nilai = 100 + Math.floor(Math.random() * 900);
    const proyekType = getProyekTypeByKeyword(keyword);
    
    demoData.push({
      no: i + 1,
      kode_tender: `${lpse.kode.toUpperCase()}-${tahun}-${String(i+1).padStart(3, '0')}`,
      nama_paket: `Paket ${keyword} ${proyekType} ${tahun} - ${i+1}`,
      nilai_pagu: `Rp ${nilai} M`,
      tanggal: `${i+15} ${getMonthByLPSE(lpse.kode)} ${tahun}`,
      tahun: tahun,
      lpse: lpse.kode,
      lpse_nama: lpse.nama,
      satuan_kerja: getSatuanKerjaByLPSE(lpse.kode),
      url_detail: `https://spse.inaproc.id/${lpse.kode}/lelang/${lpse.kode.toUpperCase()}-${tahun}-${String(i+1).padStart(3, '0')}/pengumumanlelang`,
      confidence: 'demo',
      search_mode: mode,
      kategori: getKategoriByLPSE(lpse.kode),
      metode_pengadaan: getMetodePengadaan(i)
    });
  }
  
  return demoData;
};

// Helper functions
const getProyekTypeByLPSE = (lpseKode) => {
  const types = {
    'pu': 'Jalan & Jembatan',
    'kemenkeu': 'Keuangan & Perpajakan',
    'kemenperin': 'Industri & Manufaktur',
    'pertanian': 'Pertanian & Perkebunan',
    'jabarprov': 'Infrastruktur Jawa Barat',
    'jatengprov': 'Infrastruktur Jawa Tengah',
    'jatimprov': 'Infrastruktur Jawa Timur',
    'nasional': 'Nasional'
  };
  return types[lpseKode] || 'Konstruksi';
};

const getProyekTypeByKeyword = (keyword) => {
  const keywordLower = keyword.toLowerCase();
  if (keywordLower.includes('jalan')) return 'Jalan';
  if (keywordLower.includes('jembatan')) return 'Jembatan';
  if (keywordLower.includes('gedung')) return 'Gedung';
  if (keywordLower.includes('konsultan')) return 'Konsultan';
  if (keywordLower.includes('konstruksi')) return 'Konstruksi';
  return 'Pengadaan';
};

const getMonthByLPSE = (lpseKode) => {
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const index = lpseKode.charCodeAt(0) % 12;
  return months[index];
};

const getSatuanKerjaByLPSE = (lpseKode) => {
  const satker = {
    'pu': 'Ditjen Bina Marga',
    'kemenkeu': 'Ditjen Anggaran',
    'kemenperin': 'Ditjen Industri',
    'pertanian': 'Ditjen Prasarana',
    'jabarprov': 'Dinas Pekerjaan Umum Jawa Barat',
    'jatengprov': 'Dinas PUPR Jawa Tengah',
    'jatimprov': 'Dinas Bina Marga Jawa Timur',
    'nasional': 'K/L Terkait'
  };
  return satker[lpseKode] || 'Satuan Kerja';
};

const getKategoriByLPSE = (lpseKode) => {
  if (['pu', 'kemenkeu', 'kemenperin', 'pertanian'].includes(lpseKode)) {
    return 'kementerian';
  } else if (['jabarprov', 'jatengprov', 'jatimprov'].includes(lpseKode)) {
    return 'pemerintah_provinsi';
  } else {
    return 'nasional';
  }
};

const getMetodePengadaan = (index) => {
  const metode = ['Tender Umum', 'Pemilihan Langsung', 'Pengadaan Langsung', 'Penunjukan Langsung'];
  return metode[index % metode.length];
};