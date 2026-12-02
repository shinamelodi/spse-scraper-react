// src/components/search/SearchActions.jsx (UPDATED)
import React from 'react';
import { Button, ButtonGroup, Dropdown, DropdownButton } from 'react-bootstrap';
import { useSearch } from '../../contexts/SearchContext';
import { useNotification } from '../../contexts/NotificationContext';
import { exportService } from '../../services/export/exportService';
import { useSearch as useSearchHook } from '../../hooks/useSearch';

const SearchActions = () => {
  const { results, keyword, type, resetSearch, clearResults } = useSearch();
  const { exportResults } = useSearchHook();
  const { showInfo, showSuccess, showError } = useNotification();

  const handleExportCSV = async () => {
    if (results.length === 0) {
      showInfo('Tidak ada data untuk diexport');
      return;
    }
    
    try {
      // Export via backend API
      await exportResults('csv');
      
      // Juga export client-side sebagai backup
      const exportData = exportService.formatDataForExport(results, type);
      const filename = `${type}_${keyword.replace(/\s+/g, '_')}_${new Date().getTime()}.csv`;
      exportService.toCSV(exportData, filename);
      
    } catch (error) {
      console.error('Export error:', error);
      showError('Gagal mengexport data');
    }
  };

  const handleExportExcel = async () => {
    if (results.length === 0) {
      showInfo('Tidak ada data untuk diexport');
      return;
    }
    
    try {
      const exportData = exportService.formatDataForExport(results, type);
      const result = await exportService.toExcel(exportData);
      
      if (result.success) {
        showSuccess(`✅ Data berhasil diexport (Excel)`);
      }
    } catch (error) {
      console.error('Excel export error:', error);
      showError('Export Excel belum tersedia');
    }
  };

  const handleSaveSearch = () => {
    if (!keyword.trim()) {
      showInfo('Tidak ada pencarian untuk disimpan');
      return;
    }
    
    try {
      const savedSearches = JSON.parse(localStorage.getItem('saved_searches') || '[]');
      const newSearch = {
        id: Date.now(),
        keyword,
        type,
        resultsCount: results.length,
        timestamp: new Date().toISOString(),
        filters: {}
      };
      
      const updatedSearches = [newSearch, ...savedSearches].slice(0, 20);
      localStorage.setItem('saved_searches', JSON.stringify(updatedSearches));
      
      showSuccess('✅ Pencarian disimpan ke favorit');
    } catch (error) {
      console.error('Save search error:', error);
      showError('Gagal menyimpan pencarian');
    }
  };

  const handleClearResults = () => {
    if (results.length === 0) {
      showInfo('Tidak ada hasil untuk dibersihkan');
      return;
    }
    
    clearResults();
    showInfo('Hasil pencarian dibersihkan');
  };

  const handleResetAll = () => {
    resetSearch();
    showInfo('Semua pencarian direset');
  };

  const handlePrint = () => {
    if (results.length === 0) {
      showInfo('Tidak ada data untuk dicetak');
      return;
    }
    
    window.print();
  };

  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
      <div>
        <h5 className="mb-1 d-flex align-items-center">
          <i className="fas fa-list me-2"></i>
          Hasil Pencarian
        </h5>
        {results.length > 0 && (
          <div className="small text-muted">
            Menampilkan {results.length} hasil • {keyword ? `Untuk: "${keyword}"` : 'Silakan cari'}
          </div>
        )}
      </div>
      
      <div className="export-btn-group">
        <ButtonGroup>
          <Button
            variant="outline-primary"
            size="sm"
            onClick={handleExportCSV}
            disabled={results.length === 0}
            className="d-flex align-items-center"
          >
            <i className="fas fa-file-csv me-2"></i> CSV
          </Button>
          
          <Button
            variant="outline-success"
            size="sm"
            onClick={handleExportExcel}
            disabled={results.length === 0}
            className="d-flex align-items-center"
          >
            <i className="fas fa-file-excel me-2"></i> Excel
          </Button>
          
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={handlePrint}
            disabled={results.length === 0}
            className="d-flex align-items-center"
          >
            <i className="fas fa-print me-2"></i> Print
          </Button>
          
          <DropdownButton
            as={ButtonGroup}
            variant="outline-info"
            size="sm"
            title={<i className="fas fa-ellipsis-v"></i>}
            align="end"
          >
            <Dropdown.Item onClick={handleSaveSearch}>
              <i className="fas fa-save me-2 text-primary"></i> 
              <div>
                <div className="fw-medium">Simpan Pencarian</div>
                <small className="text-muted">Simpan ke favorit</small>
              </div>
            </Dropdown.Item>
            <Dropdown.Item onClick={handleClearResults}>
              <i className="fas fa-broom me-2 text-warning"></i> 
              <div>
                <div className="fw-medium">Bersihkan Hasil</div>
                <small className="text-muted">Kosongkan tabel</small>
              </div>
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item onClick={handleResetAll}>
              <i className="fas fa-redo me-2 text-danger"></i> 
              <div>
                <div className="fw-medium">Reset Semua</div>
                <small className="text-muted">Hapus semua input</small>
              </div>
            </Dropdown.Item>
          </DropdownButton>
        </ButtonGroup>
      </div>
    </div>
  );
};

export default SearchActions;