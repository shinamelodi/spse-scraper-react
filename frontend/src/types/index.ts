// types/index.ts
export interface SearchResult {
  kode_tender: string;
  nama_paket: string;
  nilai_pagu?: string;
  pagu?: string;
  tanggal: string;
  tahun: string;
  lpse: string;
  lpse_nama: string;
  satuan_kerja?: string;
  url_detail: string;
  url_pemenang?: string;
  confidence: 'high' | 'medium' | 'low' | 'demo';
  verifikasi_status?: string;
  nama_pemenang?: string;
  rekanan?: string;
  vendor?: string;
  metode_pengadaan?: string;
  no?: number;
}

export interface SearchFilters {
  tahun: string;
  mode: string;
  limit: number;
  kategori?: string;
  provinsi?: string;
}

export interface SearchState {
  type: 'vendor' | 'package' | 'lpse';
  keyword: string;
  filters: SearchFilters;
  results: SearchResult[];
  loading: boolean;
  error: string | null;
  total: number;
  progress: number;
  selectedResult: SearchResult | null;
}

export interface Notification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration: number;
}

export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
  last_login?: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  total?: number;
  [key: string]: any;
}

export interface DashboardData {
  summary: {
    totalSearches: number;
    vendorsTracked: number;
    packagesFound: number;
    lpseSearches: number;
  };
  searchesByType: Record<string, number>;
  topKeywords: Array<{ keyword: string; count: number }>;
  recentSearches: Array<{
    type: string;
    query: string;
    timestamp: string;
    resultCount: number;
  }>;
  searchesByDay: Record<string, number>;
  sessionDuration: number;
}