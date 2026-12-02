// src/components/search/SearchContainer.jsx
import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Alert } from 'react-bootstrap';
import SearchForm from './SearchForm';
import SearchFilters from './SearchFilters';
import SearchResults from './SearchResults';
import SearchActions from './SearchActions';
import LoadingOverlay from '../common/LoadingOverlay';
import SkeletonLoading from '../common/SkeletonLoading';
import { useSearch } from '../../contexts/SearchContext';

const SearchContainer = ({ searchType = 'vendor' }) => {
  const { 
    loading, 
    error, 
    results, 
    total, 
    progress, 
    keyword,
    setSearchType,
    filters 
  } = useSearch();

  useEffect(() => {
    setSearchType(searchType);
  }, [searchType, setSearchType]);

  const getSearchTypeLabel = () => {
    switch(searchType) {
      case 'vendor': return 'Vendor';
      case 'package': return 'Paket';
      case 'lpse': return 'LPSE';
      default: return 'Pencarian';
    }
  };

  const getSearchTypeIcon = () => {
    switch(searchType) {
      case 'vendor': return '🏢';
      case 'package': return '📦';
      case 'lpse': return '🏛️';
      default: return '🔍';
    }
  };

  const getLPSEStatus = () => {
    const lpseCount = 8; // Total LPSE
    const workingLPSE = ['pu', 'kemenkeu', 'kemenperin', 'pertanian', 'jabarprov', 'nasional', 'jatengprov', 'jatimprov'];
    
    return (
      <div className="d-flex align-items-center gap-2 mt-2">
        <Badge bg="info" className="d-flex align-items-center">
          <i className="fas fa-server me-1"></i>
          {lpseCount} LPSE
        </Badge>
        <Badge bg="success" className="d-flex align-items-center">
          <i className="fas fa-check-circle me-1"></i>
          {workingLPSE.length} Aktif
        </Badge>
      </div>
    );
  };

  return (
    <Container className="py-4">
      {/* Loading Overlay */}
      <LoadingOverlay 
        active={loading} 
        progress={progress}
        message={
          progress < 30 ? 'Menyiapkan pencarian...' :
          progress < 50 ? 'Menghubungi server SPSE...' :
          progress < 70 ? 'Mengambil data dari LPSE...' :
          progress < 90 ? 'Memproses hasil pencarian...' :
          'Menyusun data hasil...'
        }
      />
      
      {/* Header Section */}
      <div className="header-gradient mb-4 p-4 rounded fade-in-up">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <div className="d-flex align-items-center mb-2">
              <div className="display-1 me-3" style={{ fontSize: '3.5rem' }}>
                {getSearchTypeIcon()}
              </div>
              <div>
                <h1 className="display-6 fw-bold text-white mb-1">
                  Pencarian {getSearchTypeLabel()} Lintas LPSE
                </h1>
                <p className="lead mb-0 text-white opacity-90">
                  Cari {searchType === 'vendor' ? 'vendor pemenang tender' : 'paket tender'} di 8 LPSE Indonesia
                </p>
                {getLPSEStatus()}
              </div>
            </div>
          </div>
          
          <div className="text-end">
            <div className="glass-card px-3 py-2 rounded-3">
              <div className="small text-white opacity-75">Tahun Default</div>
              <div className="fw-bold fs-4 text-white">{filters.tahun || '2026'}</div>
              <div className="small text-white opacity-75">Support: 2023-2026</div>
            </div>
          </div>
        </div>
      </div>

      <Row>
        {/* Left Column: Search Form & Filters */}
        <Col lg={4}>
          <Card className="enhanced-card mb-4 slide-in-left">
            <Card.Body>
              <div className="d-flex align-items-center mb-3">
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  marginRight: '12px'
                }}>
                  <i className="fas fa-search"></i>
                </div>
                <div>
                  <Card.Title className="mb-0">Form Pencarian</Card.Title>
                  <Card.Text className="small text-muted">
                    Masukkan kata kunci untuk memulai
                  </Card.Text>
                </div>
              </div>
              <SearchForm searchType={searchType} />
            </Card.Body>
          </Card>
          
          <Card className="enhanced-card slide-in-left" style={{ animationDelay: '0.1s' }}>
            <Card.Body>
              <div className="d-flex align-items-center mb-3">
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  marginRight: '12px'
                }}>
                  <i className="fas fa-filter"></i>
                </div>
                <div>
                  <Card.Title className="mb-0">Filter Pencarian</Card.Title>
                  <Card.Text className="small text-muted">
                    Sempitkan hasil pencarian
                  </Card.Text>
                </div>
              </div>
              <SearchFilters />
            </Card.Body>
          </Card>
        </Col>

        {/* Right Column: Results */}
        <Col lg={8}>
          <Card className="enhanced-card h-100 slide-in-right">
            <Card.Body>
              {/* Actions Bar */}
              <div className="mb-4">
                <SearchActions />
              </div>
              
              {/* Search Status Indicator */}
              {keyword && (
                <Alert variant="light" className="mb-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <i className="fas fa-search me-2"></i>
                      <span className="fw-medium">Pencarian:</span>
                      <Badge bg="primary" className="ms-2">{keyword}</Badge>
                      <Badge bg="info" className="ms-1">Tahun {filters.tahun || '2026'}</Badge>
                    </div>
                    <div className="small text-muted">
                      {loading ? (
                        <span className="text-warning">
                          <i className="fas fa-sync fa-spin me-1"></i>
                          Sedang diproses...
                        </span>
                      ) : (
                        <span className="text-success">
                          <i className="fas fa-check-circle me-1"></i>
                          Selesai
                        </span>
                      )}
                    </div>
                  </div>
                </Alert>
              )}
              
              {/* Loading State with Skeleton */}
              {loading && (
                <div className="search-results-loading">
                  <div className="text-center mb-4">
                    <div className="loading-spinner" style={{ margin: '0 auto' }}>
                      {[...Array(8)].map((_, i) => (
                        <div key={i} className="loading-spinner-dot"></div>
                      ))}
                    </div>
                    <p className="mt-3 fw-medium">Mencari data di 8 LPSE...</p>
                    <div className="small text-muted">
                      <i className="fas fa-info-circle me-1"></i>
                      Proses ini mungkin memakan waktu beberapa detik
                    </div>
                  </div>
                  <SkeletonLoading type="table" rows={5} />
                </div>
              )}
              
              {/* Error State */}
              {error && !loading && (
                <div className="alert alert-danger text-center slide-in-right">
                  <div className="d-flex align-items-center justify-content-center">
                    <i className="fas fa-exclamation-triangle fa-2x me-3"></i>
                    <div>
                      <h5 className="mb-1">Pencarian Gagal</h5>
                      <p className="mb-0">{error}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <small className="text-muted">
                      Periksa koneksi internet dan pastikan backend Python berjalan di port 5000
                    </small>
                  </div>
                </div>
              )}
              
              {/* Results Summary */}
              {!loading && !error && results.length > 0 && (
                <div className="alert alert-success mb-4 slide-in-right">
                  <div className="d-flex align-items-center">
                    <i className="fas fa-check-circle fa-2x me-3"></i>
                    <div>
                      <h5 className="mb-1">✅ Pencarian Berhasil!</h5>
                      <p className="mb-0">
                        Ditemukan <strong>{total}</strong> hasil pencarian untuk "
                        <strong>{keyword}</strong>" tahun <strong>{filters.tahun || '2026'}</strong>
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* No Results State */}
              {!loading && !error && results.length === 0 && keyword && (
                <div className="text-center py-5 fade-in-up">
                  <div style={{
                    width: '120px',
                    height: '120px',
                    background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 25px',
                    border: '3px dashed #dee2e6'
                  }}>
                    <i className="fas fa-search fa-3x text-muted"></i>
                  </div>
                  <h4 className="fw-bold mb-2">Tidak Ditemukan Hasil</h4>
                  <p className="text-muted mb-4">
                    Tidak ada data yang cocok dengan pencarian "<strong>{keyword}</strong>"
                  </p>
                  <div className="row justify-content-center">
                    <div className="col-md-8">
                      <Alert variant="info">
                        <Alert.Heading className="h6">
                          <i className="fas fa-lightbulb me-2"></i>
                          Tips untuk hasil yang lebih baik:
                        </Alert.Heading>
                        <ul className="mb-0">
                          <li>Gunakan kata kunci yang lebih spesifik</li>
                          <li>Coba tahun yang berbeda</li>
                          <li>Periksa ejaan kata kunci</li>
                          {searchType === 'vendor' && (
                            <li>Gunakan nama perusahaan lengkap (PT/CV)</li>
                          )}
                        </ul>
                      </Alert>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Initial State (No search yet) */}
              {!loading && !error && !keyword && (
                <div className="text-center py-5">
                  <div style={{
                    width: '150px',
                    height: '150px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 30px',
                    boxShadow: '0 20px 40px rgba(102, 126, 234, 0.3)'
                  }}>
                    <i className="fas fa-search fa-4x text-white"></i>
                  </div>
                  <h3 className="fw-bold mb-3">Mulai Pencarian Anda</h3>
                  <p className="text-muted mb-4 lead">
                    Masukkan kata kunci di form sebelah kiri untuk menemukan {searchType === 'vendor' ? 'vendor pemenang tender' : 'paket tender'}
                  </p>
                  <div className="row justify-content-center">
                    <div className="col-md-8">
                      <div className="glass-card p-4 rounded-4">
                        <h5 className="mb-3">
                          <i className="fas fa-star me-2 text-warning"></i>
                          Fitur Unggulan:
                        </h5>
                        <div className="row text-start">
                          <div className="col-md-6 mb-3">
                            <div className="d-flex align-items-center mb-2">
                              <div className="bg-primary bg-opacity-10 p-2 rounded me-3">
                                <i className="fas fa-bolt text-primary"></i>
                              </div>
                              <div>
                                <div className="fw-medium">Pencarian Real-time</div>
                                <small className="text-muted">Data langsung dari SPSE</small>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6 mb-3">
                            <div className="d-flex align-items-center mb-2">
                              <div className="bg-success bg-opacity-10 p-2 rounded me-3">
                                <i className="fas fa-download text-success"></i>
                              </div>
                              <div>
                                <div className="fw-medium">Export Data</div>
                                <small className="text-muted">CSV & Excel</small>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6 mb-3">
                            <div className="d-flex align-items-center mb-2">
                              <div className="bg-info bg-opacity-10 p-2 rounded me-3">
                                <i className="fas fa-chart-line text-info"></i>
                              </div>
                              <div>
                                <div className="fw-medium">Analytics</div>
                                <small className="text-muted">Statistik pencarian</small>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6 mb-3">
                            <div className="d-flex align-items-center mb-2">
                              <div className="bg-warning bg-opacity-10 p-2 rounded me-3">
                                <i className="fas fa-history text-warning"></i>
                              </div>
                              <div>
                                <div className="fw-medium">Riwayat</div>
                                <small className="text-muted">Penyimpanan otomatis</small>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Results Display */}
              {!loading && !error && results.length > 0 && (
                <div className="slide-in-up">
                  <SearchResults />
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SearchContainer;