// src/utils/testUtils.js
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SearchProvider } from '../contexts/SearchContext';
import { AuthProvider } from '../contexts/AuthContext';
import { NotificationProvider } from '../contexts/NotificationContext';

/**
 * Custom render dengan semua providers
 */
export const renderWithProviders = (ui, { route = '/' } = {}) => {
  window.history.pushState({}, 'Test page', route);
  
  return render(
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <SearchProvider>
            {ui}
          </SearchProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

/**
 * Mock API responses
 */
export const mockApiResponses = {
  health: {
    status: 'healthy',
    version: '9.0 - 2026 Support + Auth System',
    features: ['paket_search', 'rekanan_search'],
    lpse_count: 8
  },
  vendorSearch: {
    status: 'success',
    data: [
      {
        no: 1,
        kode_tender: 'PU-2026-001',
        nama_paket: 'Pembangunan Jalan Tol',
        nama_pemenang: 'PT Adhi Karya Tbk',
        nilai_pagu: 'Rp 2.5 T',
        tanggal: '15 Januari 2026',
        tahun: '2026',
        lpse: 'pu',
        lpse_nama: 'Kementerian PU',
        satuan_kerja: 'Ditjen Bina Marga',
        confidence: 'high'
      }
    ],
    total: 1,
    vendor: 'Adhi Karya'
  },
  packageSearch: {
    status: 'success',
    data: [
      {
        no: 1,
        kode_tender: 'PU-2026-002',
        nama_paket: 'Pengadaan Software',
        nilai_pagu: 'Rp 500 M',
        tanggal: '20 Januari 2026',
        lpse_nama: 'Kementerian PU',
        satuan_kerja: 'Ditjen IT'
      }
    ],
    total: 1
  },
  authLogin: {
    status: 'success',
    token: 'mock-jwt-token',
    user: {
      id: 1,
      email: 'test@example.com',
      name: 'Test User'
    }
  }
};

/**
 * Mock fetch untuk testing
 */
export const setupFetchMock = (responses = {}) => {
  global.fetch = jest.fn();
  
  fetch.mockImplementation((url) => {
    const responseMap = {
      'http://localhost:5000/health': mockApiResponses.health,
      'http://localhost:5000/api/search/vendor?vendor=Adhi+Karya&tahun=2026': mockApiResponses.vendorSearch,
      'http://localhost:5000/api/search/paket?keyword=jalan&tahun=2026': mockApiResponses.packageSearch,
      'http://localhost:5000/api/auth/login': mockApiResponses.authLogin,
      ...responses
    };
    
    for (const [key, value] of Object.entries(responseMap)) {
      if (url.includes(key)) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(value),
          status: 200
        });
      }
    }
    
    // Default fallback
    return Promise.resolve({
      ok: false,
      status: 404,
      json: () => Promise.resolve({ status: 'error', message: 'Not found' })
    });
  });
};

/**
 * Clear semua mocks
 */
export const clearAllMocks = () => {
  jest.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
};

/**
 * Wait untuk async operations
 */
export const waitForAsync = (ms = 0) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};