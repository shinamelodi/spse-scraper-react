// src/contexts/SearchContext.tsx
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

// Type definitions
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

interface SearchContextType extends SearchState {
  updateFilter: (key: keyof SearchFilters, value: any) => void;
  setKeyword: (keyword: string) => void;
  setSearchType: (type: SearchState['type']) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setResults: (results: SearchResult[], total: number) => void;
  setProgress: (progress: number) => void;
  setSelectedResult: (result: SearchResult | null) => void;
  resetSearch: () => void;
  resetFilters: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

interface SearchProviderProps {
  children: ReactNode;
}

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const [searchState, setSearchState] = useState<SearchState>({
    type: 'vendor',
    keyword: '',
    filters: {
      tahun: '2026',
      mode: 'pupr',
      limit: 10,
      kategori: '',
      provinsi: ''
    },
    results: [],
    loading: false,
    error: null,
    total: 0,
    progress: 0,
    selectedResult: null
  });

  const updateFilter = useCallback((key: keyof SearchFilters, value: any) => {
    setSearchState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: value
      }
    }));
  }, []);

  const setKeyword = useCallback((keyword: string) => {
    setSearchState(prev => ({
      ...prev,
      keyword
    }));
  }, []);

  const setSearchType = useCallback((type: SearchState['type']) => {
    setSearchState(prev => ({
      ...prev,
      type,
      results: [],
      keyword: '',
      error: null
    }));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setSearchState(prev => ({
      ...prev,
      loading
    }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setSearchState(prev => ({
      ...prev,
      error,
      loading: false
    }));
  }, []);

  const setResults = useCallback((results: SearchResult[], total: number) => {
    setSearchState(prev => ({
      ...prev,
      results,
      total,
      loading: false,
      error: null,
      progress: 100
    }));
  }, []);

  const setProgress = useCallback((progress: number) => {
    setSearchState(prev => ({
      ...prev,
      progress
    }));
  }, []);

  const setSelectedResult = useCallback((result: SearchResult | null) => {
    setSearchState(prev => ({
      ...prev,
      selectedResult: result
    }));
  }, []);

  const resetSearch = useCallback(() => {
    setSearchState(prev => ({
      ...prev,
      keyword: '',
      results: [],
      total: 0,
      error: null,
      progress: 0,
      selectedResult: null
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setSearchState(prev => ({
      ...prev,
      filters: {
        tahun: '2026',
        mode: 'pupr',
        limit: 10,
        kategori: '',
        provinsi: ''
      }
    }));
  }, []);

  const value: SearchContextType = {
    ...searchState,
    updateFilter,
    setKeyword,
    setSearchType,
    setLoading,
    setError,
    setResults,
    setProgress,
    setSelectedResult,
    resetSearch,
    resetFilters
  };

  return (
    <SearchContext.Provider value={value}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = (): SearchContextType => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within SearchProvider');
  }
  return context;
};