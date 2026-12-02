import React, { useState } from 'react';
import { Table, Button, Badge, Modal, Alert, Dropdown } from 'react-bootstrap';
import { useSearch } from '../../contexts/SearchContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { useSearchApi } from '../../hooks/useSearchApi';

const SearchResults = () => {
  const { results, searchType, filters, loading } = useSearch();
  const { isAuthenticated } = useAuth();
  const { addNotification } = useNotification();
  const { exportData } = useSearchApi();
  
  // State untuk modal detail
  const [selectedResult, setSelectedResult] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Fungsi untuk membuka detail
  const handleViewDetail = (result) => {
    console.log('Viewing detail for:', result);
    setSelectedResult(result);
    setShowDetail(true);
  };

  // Fungsi untuk export
  const handleExport = async () => {
    try {
      setExporting(true);
      let exportParams = {};
      
      if (searchType === 'vendor' && results.length > 0) {
        exportParams = {
          vendor: results[0]?.vendor || filters.keyword || 'vendor',
          tahun: filters.tahun || '2026',
          mode: filters.mode || 'nasional'
        };
      } else {
        exportParams = {
          keyword: filters.keyword || 'paket',
          tahun: filters.tahun || '2026',
          mode: filters.mode || 'nasional'
        };
      }
      
      await exportData(searchType, exportParams);
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
      addNotification({
        type: 'error',
        message: 'Gagal export data: ' + error.message
      });
    } finally {
      setExporting(false);
    }
  };

  // Fungsi untuk membuka link SPSE
  const openSpseLink = (url) => {
    if (url && url !== '#') {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      addNotification({
        type: 'warning',
        message: 'Link SPSE tidak tersedia'
      });
    }
  };

  // Format nilai mata uang
  const formatCurrency = (value) => {
    if (!value) return 'Tidak tersedia';
    return value;
  };

  // Warna badge LPSE
  const getLPSEBadgeColor = (lpseKode) => {
    const colors = {
      'pu': 'primary',
      'kemenkeu': 'success',
      'kemenperin': 'info',
      'pertanian': 'warning',
      'jabarprov': 'danger',
      'nasional': 'dark',
      'jatengprov': 'secondary',
      'jatimprov': 'light text-dark'
    };
    return colors[lpseKode] || 'secondary';
  };

  // Status data
  const getDataStatus = (confidence) => {
    return confidence === 'high' || confidence === 'api' 
      ? <Badge bg="success">Real</Badge>
      : <Badge bg="warning" text="dark">Demo</Badge>;
  };

  // Label mode pencarian
  const getModeLabel = (mode) => {
    const modes = {
      'nasional': { label: '🌏 Nasional', desc: 'Semua LPSE' },
      'kementerian': { label: '🏛️ Kementerian', desc: '4 Kementerian' },
      'provinsi_jawa': { label: '🗺️ Provinsi Jawa', desc: '3 Provinsi' },
      'pu': { label: '🚧 Kementerian PU', desc: 'Hanya Kemen PU' }
    };
    return modes[mode] || { label: mode, desc: '' };
  };

  // Kategori badge
  const getKategoriBadge = (kategori) => {
    const kategoriMap = {
      'kementerian': { bg: 'primary', label: 'Kementerian' },
      'pemerintah_provinsi': { bg: 'success', label: 'Provinsi' },
      'nasional': { bg: 'info', label: 'Nasional' }
    };
    
    const kat = kategoriMap[kategori] || { bg: 'secondary', label: kategori };
    return <Badge bg={kat.bg}>{kat.label}</Badge>;
  };

  // Filter hasil berdasarkan kategori/provinsi
  const filterResults = (kategori = '', provinsi = '') => {
    // Ini hanya contoh, implementasi sebenarnya tergantung struktur data
    console.log('Filtering by:', { kategori, provinsi });
    addNotification({
      type: 'info',
      message: `Filter: ${kategori || 'Semua'} ${provinsi ? `- ${provinsi}` : ''}`
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Memuat hasil pencarian...</p>
      </div>
    );
  }

  // Empty state
  if (results.length === 0) {
    return (
      <Alert variant="info" className="text-center py-4">
        <i className="fas fa-search fa-2x mb-3 text-muted"></i>
        <h5>Belum ada hasil pencarian</h5>
        <p className="mb-0">Silakan lakukan pencarian untuk menampilkan data</p>
      </Alert>
    );
  }

  const modeInfo = getModeLabel(filters.mode || 'nasional');

  return (
    <div className="search-results mt-4">
      {/* Results Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="mb-1">
            <i className="fas fa-list-check me-2"></i>
            Hasil Pencarian ({results.length} data ditemukan)
          </h5>
          <div className="d-flex align-items-center gap-3">
            <Badge bg="info" className="d-flex align-items-center">
              <i className="fas fa-filter me-1"></i>
              {modeInfo.label} • {filters.tahun || '2026'}
            </Badge>
            <small className="text-muted">
              <i className="fas fa-info-circle me-1"></i>
              {modeInfo.desc}
            </small>
          </div>
        </div>
        
        <div className="d-flex gap-2">
          <Dropdown>
            <Dropdown.Toggle variant="outline-primary" size="sm">
              <i className="fas fa-filter me-2"></i>
              Filter
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Header>Filter Kategori</Dropdown.Header>
              <Dropdown.Item onClick={() => filterResults('kementerian', '')}>
                <i className="fas fa-landmark me-2"></i>Kementerian
              </Dropdown.Item>
              <Dropdown.Item onClick={() => filterResults('pemerintah_provinsi', '')}>
                <i className="fas fa-map me-2"></i>Pemerintah Provinsi
              </Dropdown.Item>
              <Dropdown.Item onClick={() => filterResults('nasional', '')}>
                <i className="fas fa-globe me-2"></i>Nasional
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Header>Filter Provinsi</Dropdown.Header>
              <Dropdown.Item onClick={() => filterResults('', 'Jawa Barat')}>
                <i className="fas fa-map-marker-alt me-2"></i>Jawa Barat
              </Dropdown.Item>
              <Dropdown.Item onClick={() => filterResults('', 'Jawa Tengah')}>
                <i className="fas fa-map-marker-alt me-2"></i>Jawa Tengah
              </Dropdown.Item>
              <Dropdown.Item onClick={() => filterResults('', 'Jawa Timur')}>
                <i className="fas fa-map-marker-alt me-2"></i>Jawa Timur
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
          
          <Button 
            variant="outline-success" 
            size="sm"
            onClick={() => setShowExportModal(true)}
          >
            <i className="fas fa-download me-2"></i>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Mode Stats */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card border-0 bg-light">
            <div className="card-body p-3">
              <div className="d-flex align-items-center">
                <div className="bg-primary rounded-circle p-2 me-3">
                  <i className="fas fa-building text-white"></i>
                </div>
                <div>
                  <div className="fw-bold">{results.filter(r => r.kategori === 'kementerian').length}</div>
                  <small className="text-muted">Kementerian</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card border-0 bg-light">
            <div className="card-body p-3">
              <div className="d-flex align-items-center">
                <div className="bg-success rounded-circle p-2 me-3">
                  <i className="fas fa-map text-white"></i>
                </div>
                <div>
                  <div className="fw-bold">{results.filter(r => r.kategori === 'pemerintah_provinsi').length}</div>
                  <small className="text-muted">Provinsi</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card border-0 bg-light">
            <div className="card-body p-3">
              <div className="d-flex align-items-center">
                <div className="bg-info rounded-circle p-2 me-3">
                  <i className="fas fa-server text-white"></i>
                </div>
                <div>
                  <div className="fw-bold">{results.length}</div>
                  <small className="text-muted">Total Paket</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card border-0 bg-light">
            <div className="card-body p-3">
              <div className="d-flex align-items-center">
                <div className="bg-warning rounded-circle p-2 me-3">
                  <i className="fas fa-database text-white"></i>
                </div>
                <div>
                  <div className="fw-bold">
                    {results.filter(r => r.confidence !== 'demo').length}
                  </div>
                  <small className="text-muted">Data Real</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="table-responsive">
        <Table hover bordered className="align-middle">
          <thead className="table-light">
            <tr>
              <th width="5%">No</th>
              <th width="10%">Tahun</th>
              <th width="15%">LPSE</th>
              <th width={searchType === 'vendor' ? '15%' : '18%'}>Kode Tender</th>
              <th width={searchType === 'vendor' ? '25%' : '30%'}>
                {searchType === 'vendor' ? 'Nama Paket' : 'Nama Paket'}
              </th>
              {searchType === 'vendor' && (
                <th width="15%">Pemenang</th>
              )}
              <th width="12%">Nilai Pagu</th>
              <th width="10%">Kategori</th>
              <th width="8%">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item, index) => (
              <tr key={`${item.kode_tender}-${index}`}>
                <td className="fw-bold">{item.no || index + 1}</td>
                <td>
                  <Badge bg={item.tahun === '2026' ? 'info' : 'secondary'}>
                    {item.tahun}
                  </Badge>
                </td>
                <td>
                  <div className="d-flex align-items-center">
                    <Badge bg={getLPSEBadgeColor(item.lpse)} className="me-2">
                      {item.lpse_nama.substring(0, 3)}
                    </Badge>
                    <div>
                      <div className="small fw-medium">{item.lpse_nama}</div>
                      {item.satuan_kerja && (
                        <small className="text-muted d-block">
                          {item.satuan_kerja.substring(0, 20)}...
                        </small>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <code className="text-primary">{item.kode_tender}</code>
                </td>
                <td>
                  <div className="fw-medium">{item.nama_paket}</div>
                  {item.metode_pengadaan && (
                    <small className="text-muted d-block">
                      <i className="fas fa-tag me-1"></i>
                      {item.metode_pengadaan}
                    </small>
                  )}
                </td>
                {searchType === 'vendor' && (
                  <td>
                    <div className="fw-bold text-primary">
                      {item.nama_pemenang || item.rekanan || 'Tidak tersedia'}
                    </div>
                  </td>
                )}
                <td className="fw-bold text-success">
                  {formatCurrency(item.nilai_pagu || item.pagu)}
                </td>
                <td>
                  {getKategoriBadge(item.kategori)}
                </td>
                <td>
                  <div className="d-flex gap-1">
                    {/* Tombol Detail */}
                    <Button
                      size="sm"
                      variant="outline-primary"
                      onClick={() => handleViewDetail(item)}
                      title="Lihat detail"
                    >
                      <i className="fas fa-eye"></i>
                    </Button>
                    
                    {/* Tombol Buka SPSE */}
                    <Button
                      size="sm"
                      variant="outline-success"
                      onClick={() => openSpseLink(item.url_detail)}
                      title="Buka di SPSE"
                      disabled={!item.url_detail || item.url_detail === '#'}
                    >
                      <i className="fas fa-external-link-alt"></i>
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {/* Summary Footer */}
      <div className="d-flex justify-content-between align-items-center mt-3 p-3 bg-light rounded">
        <div>
          <small className="text-muted">
            Mode: <strong>{modeInfo.label}</strong> • 
            Tahun: <strong>{filters.tahun || '2026'}</strong> • 
            Hasil: <strong>{results.length} paket</strong>
          </small>
        </div>
        <div>
          <small className="text-muted">
            <i className="fas fa-sync-alt me-1"></i>
            Diperbarui: {new Date().toLocaleTimeString('id-ID')}
          </small>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedResult && (
        <Modal show={showDetail} onHide={() => setShowDetail(false)} size="lg">
          <Modal.Header closeButton className="bg-primary text-white">
            <Modal.Title>
              <i className="fas fa-info-circle me-2"></i>
              Detail {searchType === 'vendor' ? 'Vendor' : 'Paket'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <h5 className="mb-3">{selectedResult.nama_paket}</h5>
              
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="mb-3">
                    <strong><i className="fas fa-hashtag me-2"></i>Kode Tender:</strong>
                    <div className="mt-1">
                      <code className="bg-light p-2 rounded d-block">
                        {selectedResult.kode_tender}
                      </code>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-calendar-alt me-2"></i>Tahun:</strong>
                    <div className="mt-1">
                      <Badge bg={selectedResult.tahun === '2026' ? 'info' : 'secondary'}>
                        {selectedResult.tahun}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-server me-2"></i>LPSE:</strong>
                    <div className="mt-1">
                      <Badge bg={getLPSEBadgeColor(selectedResult.lpse)} className="me-2">
                        {selectedResult.lpse_nama}
                      </Badge>
                      {getKategoriBadge(selectedResult.kategori)}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-filter me-2"></i>Mode Pencarian:</strong>
                    <div className="mt-1">
                      {getModeLabel(selectedResult.search_mode || 'nasional').label}
                    </div>
                  </div>
                </div>
                
                <div className="col-md-6">
                  <div className="mb-3">
                    <strong><i className="fas fa-money-bill-wave me-2"></i>Nilai Pagu:</strong>
                    <div className="mt-1">
                      <h4 className="fw-bold text-success">
                        {formatCurrency(selectedResult.nilai_pagu || selectedResult.pagu)}
                      </h4>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-building me-2"></i>Satuan Kerja:</strong>
                    <div className="mt-1">
                      {selectedResult.satuan_kerja || 'Tidak tersedia'}
                    </div>
                  </div>
                  
                  {searchType === 'vendor' && selectedResult.nama_pemenang && (
                    <div className="mb-3">
                      <strong><i className="fas fa-trophy me-2"></i>Pemenang:</strong>
                      <div className="mt-1">
                        <span className="fw-bold text-primary">
                          {selectedResult.nama_pemenang}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {selectedResult.metode_pengadaan && (
                    <div className="mb-3">
                      <strong><i className="fas fa-tag me-2"></i>Metode Pengadaan:</strong>
                      <div className="mt-1">
                        {selectedResult.metode_pengadaan}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-top">
                <h6 className="border-bottom pb-2">Informasi Tambahan</h6>
                <p className="mb-2">
                  <strong>Tanggal:</strong> {selectedResult.tanggal || selectedResult.tahun}
                </p>
                <p className="mb-2">
                  <strong>Status Data:</strong> {getDataStatus(selectedResult.confidence)}
                </p>
                <p className="mb-0">
                  <strong>URL SPSE:</strong>
                  {' '}
                  {selectedResult.url_detail && selectedResult.url_detail !== '#' ? (
                    <a 
                      href={selectedResult.url_detail} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-decoration-none"
                    >
                      <i className="fas fa-external-link-alt me-1"></i>
                      Buka di SPSE
                    </a>
                  ) : (
                    <span className="text-muted">Tidak tersedia</span>
                  )}
                </p>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetail(false)}>
              <i className="fas fa-times me-1"></i>Tutup
            </Button>
            {selectedResult.url_detail && selectedResult.url_detail !== '#' && (
              <Button 
                variant="primary" 
                onClick={() => openSpseLink(selectedResult.url_detail)}
              >
                <i className="fas fa-external-link-alt me-1"></i>
                Buka di SPSE
              </Button>
            )}
          </Modal.Footer>
        </Modal>
      )}

      {/* Export Modal */}
      <Modal show={showExportModal} onHide={() => !exporting && setShowExportModal(false)}>
        <Modal.Header closeButton={!exporting}>
          <Modal.Title>
            <i className="fas fa-download me-2"></i>
            Export Data
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Anda akan mengexport <strong>{results.length} data</strong> ke format CSV.</p>
          
          <Alert variant="info">
            <i className="fas fa-info-circle me-2"></i>
            <strong>Detail Export:</strong>
            <ul className="mb-0 mt-2">
              <li>Mode: {modeInfo.label}</li>
              <li>Tahun: {filters.tahun || '2026'}</li>
              <li>Jenis: {searchType === 'vendor' ? 'Vendor' : 'Paket'}</li>
              <li>Format: CSV (Excel compatible)</li>
            </ul>
          </Alert>
          
          <div className="small text-muted">
            <i className="fas fa-lightbulb me-1"></i>
            Data akan diexport dengan semua kolom yang terlihat di tabel.
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowExportModal(false)}
            disabled={exporting}
          >
            Batal
          </Button>
          <Button 
            variant="success" 
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Mengexport...
              </>
            ) : (
              <>
                <i className="fas fa-download me-2"></i>
                Export ({results.length} data)
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default SearchResults;