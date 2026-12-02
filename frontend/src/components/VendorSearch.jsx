import React, { useState, useEffect, useRef } from 'react';
import {
  Form, Button, Row, Col, Card, Alert, Badge, Spinner,
  Table, Container, InputGroup, ProgressBar, Modal
} from 'react-bootstrap';
import { useApi } from '../contexts/ApiContext';
import { validateSearchInput, validateTahun, validateMode } from '../utils/validators';
import { POPULAR_VENDORS, SEARCH_MODES, COLOR_MAPPINGS } from '../utils/constants';
import SkeletonResult from '../components/common/SkeletonResult';
import MobileResultCard from '../components/common/MobileResultCard';
import { trackPageView, trackSearch } from '../utils/analytics';

const VendorSearch = () => {
  const { searchVendor, exportData, isLoading, addToast, backendStatus } = useApi();
  
  const [formData, setFormData] = useState({
    vendor: '',
    tahun: '2026',
    mode: 'pupr',
    limit: '10'
  });
  
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [searchProgress, setSearchProgress] = useState(0);
  const [selectedResult, setSelectedResult] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const searchRef = useRef(null);

  // Mode options
  const searchModes = SEARCH_MODES;

  // Track page view
  useEffect(() => {
    trackPageView('Pencarian Vendor');
    
    // Handle window resize
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-scroll to results after search
  useEffect(() => {
    if (results.length > 0 && searchRef.current) {
      searchRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [results]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const getModeLabel = (modeValue) => {
    const mode = searchModes.find(m => m.value === modeValue);
    return mode ? mode.label : 'PUPR Saja';
  };

  const getModeDescription = (modeValue) => {
    const mode = searchModes.find(m => m.value === modeValue);
    return mode ? mode.description : 'Hanya LPSE Kementerian PUPR';
  };

  const getModeIcon = (modeValue) => {
    const mode = searchModes.find(m => m.value === modeValue);
    return mode ? mode.icon : 'fas fa-hard-hat';
  };

  const validateForm = () => {
    const errors = {};
    
    // Validate vendor name
    const vendorErrors = validateSearchInput(formData.vendor, 'vendor');
    if (vendorErrors.length > 0) {
      errors.vendor = vendorErrors;
    }
    
    // Validate tahun
    const tahunErrors = validateTahun(formData.tahun);
    if (tahunErrors.length > 0) {
      errors.tahun = tahunErrors;
    }
    
    // Validate mode
    const modeErrors = validateMode(formData.mode);
    if (modeErrors.length > 0) {
      errors.mode = modeErrors;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSearch = async () => {
    // Validate form
    if (!validateForm()) {
      addToast('Harap perbaiki kesalahan validasi sebelum mencari', 'warning');
      return;
    }
    
    // Reset states
    setError(null);
    setResults([]);
    setTotal(0);
    setSearchProgress(0);

    try {
      // Show progress animation
      const progressInterval = setInterval(() => {
        setSearchProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 300);

      // Call API
      const searchResults = await searchVendor({
        vendor: formData.vendor,
        tahun: formData.tahun,
        mode: formData.mode,
        limit: parseInt(formData.limit)
      });

      // Clear progress interval
      clearInterval(progressInterval);
      setSearchProgress(100);

      // Update results
      setResults(searchResults);
      setTotal(searchResults.length);
      
      // Track search
      trackSearch('vendor', { 
        vendor: formData.vendor, 
        tahun: formData.tahun,
        mode: formData.mode 
      }, searchResults.length);
      
      // Show success message
      if (searchResults.length === 0) {
        setError(`Tidak ditemukan paket yang dimenangkan oleh "${formData.vendor}" pada tahun ${formData.tahun}`);
        addToast(`Tidak ditemukan hasil untuk "${formData.vendor}"`, 'info');
      } else {
        addToast(`Ditemukan ${searchResults.length} paket untuk "${formData.vendor}"`, 'success');
      }

    } catch (error) {
      console.error('Search error:', error);
      setError(error.message || 'Terjadi kesalahan saat mencari vendor');
      addToast('Gagal mencari vendor: ' + error.message, 'danger');
    } finally {
      // Reset progress after delay
      setTimeout(() => setSearchProgress(0), 1000);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  const handlePopularVendorClick = (vendor) => {
    setFormData(prev => ({ ...prev, vendor }));
    
    // Delay sedikit agar state terupdate sebelum search
    setTimeout(() => {
      handleSearch();
    }, 100);
  };

  const handleExport = async () => {
    try {
      if (results.length === 0) {
        addToast('Tidak ada data untuk diexport', 'warning');
        return;
      }
      
      await exportData('vendor', {
        vendor: formData.vendor,
        tahun: formData.tahun,
        mode: formData.mode
      });
      
    } catch (error) {
      addToast('Gagal export data: ' + error.message, 'danger');
    }
  };

  const handleViewDetail = (result) => {
    setSelectedResult(result);
    setShowDetailModal(true);
  };

  const handleCopyCode = (kode) => {
    navigator.clipboard.writeText(kode)
      .then(() => addToast('Kode tender disalin!', 'success'))
      .catch(() => addToast('Gagal menyalin kode', 'danger'));
  };

  // Get LPSE badge color
  const getLPSEBadgeColor = (lpseKode) => {
    return COLOR_MAPPINGS[lpseKode] || 'secondary';
  };

  // Format nilai pagu
  const formatPagu = (pagu) => {
    if (!pagu) return 'Tidak tersedia';
    if (pagu.includes('Rp')) return pagu;
    return `Rp ${pagu}`;
  };

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="header-gradient mb-4 rounded" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '15px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        <div className="container py-4">
          <Row className="align-items-center">
            <Col md={8}>
              <h1 className="display-6 fw-bold text-white mb-2">
                <i className="fas fa-trophy me-3"></i>Pencarian Vendor Lintas LPSE
              </h1>
              <p className="lead mb-0 text-white opacity-90">
                Cari vendor pemenang tender di <strong>8 LPSE Indonesia</strong>
                {backendStatus === 'online' ? (
                  <Badge bg="success" className="ms-2">
                    <i className="fas fa-plug me-1"></i>Backend v9.0
                  </Badge>
                ) : (
                  <Badge bg="warning" className="ms-2">
                    <i className="fas fa-exclamation-triangle me-1"></i>Demo Mode
                  </Badge>
                )}
                {formData.tahun === '2026' && (
                  <Badge bg="info" className="ms-2">
                    <i className="fas fa-calendar-star me-1"></i>2026 Ready!
                  </Badge>
                )}
              </p>
            </Col>
            <Col md={4} className="text-md-end">
              <Button variant="light" href="/nasional" className="fw-bold">
                <i className="fas fa-search me-1"></i>Cari Paket Nasional
              </Button>
            </Col>
          </Row>
        </div>
      </div>

      {/* Search Form */}
      <Card className="search-container shadow-lg mb-4 border-0">
        <Card.Body className="p-4">
          <h3 className="mb-4 text-primary">
            <i className="fas fa-building me-2"></i>Cari Vendor Pemenang Tender
          </h3>
          
          <Form onSubmit={handleSubmit}>
            <Row className="g-3 align-items-end">
              {/* Vendor Input */}
              <Col md={4}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-industry me-1"></i>Nama Vendor/Penyedia Jasa
                </Form.Label>
                <InputGroup className="mb-2">
                  <InputGroup.Text>
                    <i className="fas fa-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    size="lg"
                    name="vendor"
                    value={formData.vendor}
                    onChange={handleInputChange}
                    placeholder="Contoh: Adhi Karya, Wijaya Karya, Rafindo"
                    required
                    disabled={isLoading}
                    isInvalid={!!validationErrors.vendor}
                    autoFocus
                  />
                  {validationErrors.vendor && (
                    <Form.Control.Feedback type="invalid">
                      {validationErrors.vendor.join(', ')}
                    </Form.Control.Feedback>
                  )}
                </InputGroup>
                <Form.Text className="text-muted">
                  Masukkan nama vendor/penyedia jasa pemenang tender
                </Form.Text>
              </Col>
              
              {/* Tahun Input */}
              <Col md={2}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-calendar-alt me-1"></i>Tahun
                </Form.Label>
                <Form.Select
                  size="lg"
                  name="tahun"
                  value={formData.tahun}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  isInvalid={!!validationErrors.tahun}
                >
                  <option value="2023">2023</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026 🎉</option>
                </Form.Select>
                {validationErrors.tahun && (
                  <Form.Text className="text-danger">
                    {validationErrors.tahun.join(', ')}
                  </Form.Text>
                )}
                <small className="text-muted">
                  {formData.tahun === '2026' ? '🎉 Tahun 2026 Ready!' : `Tahun ${formData.tahun}`}
                </small>
              </Col>
              
              {/* Mode Input */}
              <Col md={2}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-filter me-1"></i>Mode Pencarian
                </Form.Label>
                <Form.Select
                  size="lg"
                  name="mode"
                  value={formData.mode}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  isInvalid={!!validationErrors.mode}
                >
                  {searchModes.map((mode, index) => (
                    <option key={index} value={mode.value}>{mode.label}</option>
                  ))}
                </Form.Select>
                {validationErrors.mode && (
                  <Form.Text className="text-danger">
                    {validationErrors.mode.join(', ')}
                  </Form.Text>
                )}
                <small className="text-muted">{getModeDescription(formData.mode)}</small>
              </Col>
              
              {/* Limit Input */}
              <Col md={2}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-list-ol me-1"></i>Jumlah Data
                </Form.Label>
                <Form.Select
                  size="lg"
                  name="limit"
                  value={formData.limit}
                  onChange={handleInputChange}
                  disabled={isLoading}
                >
                  <option value="5">5 Data</option>
                  <option value="10">10 Data</option>
                  <option value="20">20 Data</option>
                  <option value="50">50 Data</option>
                </Form.Select>
              </Col>
              
              {/* Search Button */}
              <Col md={2}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-100 py-3"
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    fontWeight: 'bold',
                    fontSize: '1.1rem'
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Mencari...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-search me-2"></i>
                      {formData.tahun === '2026' ? '🔍 Cari 2026' : 'Cari Vendor'}
                    </>
                  )}
                </Button>
              </Col>
            </Row>
            
            {/* Mode Selection Info */}
            <Alert variant="info" className="mt-3">
              <div className="d-flex align-items-center">
                <i className={`${getModeIcon(formData.mode)} me-2`}></i>
                <div>
                  <strong>Mode: {getModeLabel(formData.mode)}</strong> - {getModeDescription(formData.mode)}
                  {formData.tahun === '2026' && (
                    <span className="ms-2">
                      <Badge bg="success">
                        <i className="fas fa-calendar-check me-1"></i>2026 Data
                      </Badge>
                    </span>
                  )}
                </div>
              </div>
            </Alert>
            
            {/* Search Progress */}
            {isLoading && (
              <div className="mt-3">
                <ProgressBar 
                  now={searchProgress} 
                  label={`${searchProgress}%`}
                  variant="primary"
                  animated
                  striped
                  className="mb-2"
                />
                <small className="text-muted d-flex align-items-center">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Mencari data pemenang tender tahun {formData.tahun} di mode {formData.mode}...
                </small>
              </div>
            )}
            
            {/* Backend Status */}
            {backendStatus === 'offline' && (
              <Alert variant="warning" className="mt-3 d-flex align-items-center">
                <i className="fas fa-exclamation-triangle me-2 fs-4"></i>
                <div>
                  <strong>Backend Python tidak ditemukan!</strong> 
                  <div className="small">Menampilkan data demo. Pastikan server Python berjalan di port 5000 untuk data real.</div>
                </div>
              </Alert>
            )}
            
            {/* Popular Vendors */}
            <div className="mt-4 pt-3 border-top">
              <Form.Label className="fw-bold mb-3">
                <i className="fas fa-crown me-1"></i>Vendor Populer
              </Form.Label>
              <div className="d-flex flex-wrap gap-2">
                {POPULAR_VENDORS.map((vendor, index) => (
                  <Button
                    key={index}
                    variant={formData.vendor === vendor ? "primary" : "outline-primary"}
                    className="keyword-example"
                    onClick={() => handlePopularVendorClick(vendor)}
                    disabled={isLoading}
                    style={{ transition: 'all 0.3s ease' }}
                  >
                    <i className="fas fa-building me-1"></i>
                    {vendor}
                    {formData.vendor === vendor && (
                      <i className="fas fa-check ms-1"></i>
                    )}
                  </Button>
                ))}
              </div>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Error Alert */}
      {error && !error.includes('Tidak ditemukan') && (
        <Alert variant="danger" className="mt-4">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && <SkeletonResult type="vendor" count={3} />}

      {/* Results Section */}
      {!isLoading && results.length > 0 && (
        <div className="mt-5 fade-in" ref={searchRef}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="text-dark">
              <i className="fas fa-list-check me-2"></i>Hasil Pencarian
              <Badge bg="primary" className="ms-2 fs-6">
                Mode: {getModeLabel(formData.mode)}
              </Badge>
              {formData.tahun === '2026' && (
                <Badge bg="info" className="ms-2 fs-6">
                  <i className="fas fa-calendar-star me-1"></i>2026
                </Badge>
              )}
            </h3>
            
            <div className="d-flex align-items-center gap-3">
              <Badge bg="primary" className="fs-6 px-3 py-2">
                <i className="fas fa-building me-1"></i>{formData.vendor}
              </Badge>
              <Badge bg="success" className="fs-6 px-3 py-2">
                <i className="fas fa-trophy me-1"></i>{total} Paket Dimenangkan
              </Badge>
              <Badge bg="info" className="fs-6 px-3 py-2">
                <i className="fas fa-database me-1"></i>Data Real
              </Badge>
              {formData.tahun === '2026' && (
                <Badge bg="warning" className="fs-6 px-3 py-2">
                  <i className="fas fa-star me-1"></i>2026 Data
                </Badge>
              )}
            </div>
          </div>

          {/* Mobile View */}
          {isMobile ? (
            <div className="d-block d-md-none">
              {results.map((result, index) => (
                <MobileResultCard 
                  key={`${result.kode_tender}-${index}`} 
                  result={result} 
                  index={index} 
                />
              ))}
            </div>
          ) : (
            /* Desktop Table View */
            <Card className="shadow-sm border-0">
              <Card.Body className="p-0">
                <div className="table-responsive rounded" style={{ border: '1px solid #dee2e6' }}>
                  <Table hover className="mb-0">
                    <thead className="table-primary" style={{ backgroundColor: '#e3f2fd' }}>
                      <tr>
                        <th className="py-3 px-4">No</th>
                        <th className="py-3 px-4">Tahun</th>
                        <th className="py-3 px-4">LPSE</th>
                        <th className="py-3 px-4">Kode Tender</th>
                        <th className="py-3 px-4">Nama Paket</th>
                        <th className="py-3 px-4">Pemenang</th>
                        <th className="py-3 px-4">Nilai Pagu</th>
                        <th className="py-3 px-4">Satuan Kerja</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((result, index) => (
                        <tr key={`${result.kode_tender}-${index}`} className="align-middle">
                          <td className="px-4 fw-bold">{index + 1}</td>
                          <td className="px-4">
                            <Badge bg={result.tahun === '2026' ? 'info' : 'secondary'} className="px-3 py-2">
                              {result.tahun || formData.tahun}
                              {result.tahun === '2026' && <i className="fas fa-star ms-1"></i>}
                            </Badge>
                          </td>
                          <td className="px-4">
                            <Badge bg={getLPSEBadgeColor(result.lpse)} className="px-3 py-2">
                              {result.lpse_nama || result.lpse || 'LPSE'}
                            </Badge>
                          </td>
                          <td className="px-4">
                            <code className="bg-light p-1 rounded">{result.kode_tender || 'N/A'}</code>
                          </td>
                          <td className="px-4">
                            <div className="d-flex flex-column">
                              <span className="fw-medium">{result.nama_paket || 'Paket tidak tersedia'}</span>
                              {result.metode_pengadaan && (
                                <small className="text-muted">
                                  <i className="fas fa-tasks me-1"></i>
                                  {result.metode_pengadaan}
                                </small>
                              )}
                            </div>
                          </td>
                          <td className="px-4">
                            <strong>{result.nama_pemenang || result.rekanan || formData.vendor}</strong>
                          </td>
                          <td className="px-4 fw-bold text-success">
                            {formatPagu(result.nilai_pagu || result.pagu)}
                          </td>
                          <td className="px-4">
                            <div className="text-primary">
                              <i className="fas fa-briefcase me-1"></i>
                              <small>{result.satuan_kerja || 'Tidak tersedia'}</small>
                            </div>
                          </td>
                          <td className="px-4">
                            <Badge bg={result.confidence === 'high' || result.confidence === 'api' ? 'success' : 'warning'} className="px-3 py-2">
                              {result.confidence === 'high' || result.confidence === 'api' ? 'Verified' : 'Demo'}
                            </Badge>
                          </td>
                          <td className="px-4">
                            <div className="d-flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline-success"
                                onClick={() => handleViewDetail(result)}
                                title="Lihat detail paket"
                                className="px-3"
                              >
                                <i className="fas fa-eye me-1"></i>Detail
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline-primary"
                                href={result.url_detail || '#'}
                                target="_blank"
                                title="Buka di SPSE"
                                className="px-3"
                                disabled={!result.url_detail || result.url_detail === '#'}
                              >
                                <i className="fas fa-external-link-alt me-1"></i>SPSE
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline-secondary"
                                onClick={() => handleCopyCode(result.kode_tender)}
                                title="Salin kode tender"
                                className="px-3"
                              >
                                <i className="fas fa-copy me-1"></i>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Export Section */}
          <Alert variant="info" className="mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="mb-1">
                  <i className="fas fa-download me-2"></i>Export Data
                </h6>
                <p className="mb-0 text-muted">
                  Download hasil pencarian dalam format CSV untuk analisis lebih lanjut
                </p>
              </div>
              <div className="d-flex gap-2">
                <Button 
                  variant="info" 
                  onClick={handleExport}
                  className="px-4 py-2"
                >
                  <i className="fas fa-file-csv me-1"></i>Download CSV ({formData.tahun})
                </Button>
                <Button 
                  variant="outline-info" 
                  onClick={() => window.print()}
                  className="px-4 py-2"
                >
                  <i className="fas fa-print me-1"></i>Cetak
                </Button>
              </div>
            </div>
          </Alert>
        </div>
      )}

      {/* No Results Message */}
      {!isLoading && results.length === 0 && formData.vendor && error?.includes('Tidak ditemukan') && (
        <div className="text-center py-5 my-5">
          <div className="mb-4">
            <i className="fas fa-trophy fa-4x text-muted opacity-50"></i>
          </div>
          <h4 className="text-muted mb-3">Tidak Ada Paket Dimenangkan</h4>
          <p className="text-muted mb-4">
            Vendor <strong>"{formData.vendor}"</strong> tidak memiliki paket yang dimenangkan 
            pada tahun <strong>{formData.tahun}</strong> (Mode: <strong>{getModeLabel(formData.mode)}</strong>).
          </p>
          {formData.tahun === '2026' && (
            <Alert variant="info" className="mb-4">
              <h5 className="text-info">
                <i className="fas fa-info-circle me-2"></i>Info Tahun 2026
              </h5>
              <p className="mb-0">
                Data tender untuk tahun 2026 mungkin belum tersedia di sistem SPSE. 
                Coba tahun sebelumnya seperti 2025 atau 2024.
              </p>
            </Alert>
          )}
          <Alert variant="warning" className="text-start">
            <h5 className="mb-3">
              <i className="fas fa-lightbulb me-2"></i>Saran Pencarian:
            </h5>
            <ul className="mb-0">
              <li className="mb-1">Coba vendor lain seperti <strong>Adhi Karya</strong> atau <strong>Wijaya Karya</strong></li>
              <li className="mb-1">Cari tahun yang berbeda (coba: 2023, 2024, 2025)</li>
              <li className="mb-1">Coba mode pencarian yang lebih luas (Semua Kementerian atau Nasional)</li>
              <li className="mb-1">Periksa ejaan nama vendor</li>
              <li>Coba vendor populer yang tersedia di atas</li>
            </ul>
          </Alert>
        </div>
      )}

      {/* Initial Welcome State */}
      {!isLoading && results.length === 0 && !formData.vendor && (
        <div className="text-center py-5 my-5">
          <div className="mb-4">
            <i className="fas fa-trophy fa-4x text-primary opacity-50"></i>
          </div>
          <h3 className="text-primary mb-3">Pencarian Pemenang Tender 2026 Ready!</h3>
          <p className="text-muted mb-4 lead">
            Cari vendor pemenang tender di <strong>8 LPSE INDONESIA</strong>.
            Mendukung tahun <strong>2023 hingga 2026</strong>.
          </p>
          
          <div className="mt-4">
            <Button 
              variant="primary" 
              size="lg"
              onClick={() => handlePopularVendorClick('Adhi Karya')}
              className="me-2"
            >
              <i className="fas fa-building me-1"></i>Coba "Adhi Karya"
            </Button>
            <Button 
              variant="outline-primary" 
              size="lg"
              onClick={() => handlePopularVendorClick('Wijaya Karya')}
            >
              <i className="fas fa-industry me-1"></i>Coba "Wijaya Karya"
            </Button>
          </div>
        </div>
      )}

      {/* Result Detail Modal */}
      <Modal 
        show={showDetailModal} 
        onHide={() => setShowDetailModal(false)} 
        size="lg"
        centered
      >
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            <i className="fas fa-info-circle me-2"></i>
            Detail Paket Tender
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedResult ? (
            <div>
              <h5 className="mb-3">{selectedResult.nama_paket || 'Paket tidak tersedia'}</h5>
              
              <Row className="mb-3">
                <Col md={6}>
                  <div className="mb-3">
                    <strong><i className="fas fa-hashtag me-2"></i>Kode Tender:</strong>
                    <div className="mt-1">
                      <code className="bg-light p-2 rounded d-block">
                        {selectedResult.kode_tender || 'N/A'}
                      </code>
                      <Button 
                        size="sm" 
                        variant="outline-secondary" 
                        className="mt-2"
                        onClick={() => handleCopyCode(selectedResult.kode_tender)}
                      >
                        <i className="fas fa-copy me-1"></i>Salin Kode
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-calendar-alt me-2"></i>Tahun:</strong>
                    <div className="mt-1">
                      <Badge bg={selectedResult.tahun === '2026' ? 'info' : 'secondary'}>
                        {selectedResult.tahun || formData.tahun}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-building me-2"></i>LPSE:</strong>
                    <div className="mt-1">
                      <Badge bg={getLPSEBadgeColor(selectedResult.lpse)}>
                        {selectedResult.lpse_nama || selectedResult.lpse || 'LPSE'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-trophy me-2"></i>Pemenang:</strong>
                    <div className="mt-1">
                      <strong>{selectedResult.nama_pemenang || selectedResult.rekanan || formData.vendor}</strong>
                    </div>
                  </div>
                </Col>
                
                <Col md={6}>
                  <div className="mb-3">
                    <strong><i className="fas fa-money-bill-wave me-2"></i>Nilai Pagu:</strong>
                    <div className="mt-1">
                      <h4 className="fw-bold text-success">
                        {formatPagu(selectedResult.nilai_pagu || selectedResult.pagu)}
                      </h4>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-briefcase me-2"></i>Satuan Kerja:</strong>
                    <div className="mt-1">
                      {selectedResult.satuan_kerja || 'Tidak tersedia'}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-tasks me-2"></i>Metode Pengadaan:</strong>
                    <div className="mt-1">
                      {selectedResult.metode_pengadaan || 'Tidak tersedia'}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="fas fa-shield-alt me-2"></i>Status Verifikasi:</strong>
                    <div className="mt-1">
                      <Badge bg={selectedResult.confidence === 'high' || selectedResult.confidence === 'api' ? 'success' : 'warning'}>
                        {selectedResult.confidence === 'high' || selectedResult.confidence === 'api' ? 'Verified' : 'Demo'}
                      </Badge>
                    </div>
                  </div>
                </Col>
              </Row>
              
              <div className="mt-4">
                <h6 className="border-bottom pb-2">Link Tender</h6>
                <div className="d-flex gap-2">
                  {selectedResult.url_detail && selectedResult.url_detail !== '#' && (
                    <Button 
                      variant="primary" 
                      href={selectedResult.url_detail} 
                      target="_blank"
                      className="flex-fill"
                    >
                      <i className="fas fa-external-link-alt me-1"></i>
                      Buka Detail Tender
                    </Button>
                  )}
                  
                  {selectedResult.url_pemenang && selectedResult.url_pemenang !== '#' && (
                    <Button 
                      variant="success" 
                      href={selectedResult.url_pemenang} 
                      target="_blank"
                      className="flex-fill"
                    >
                      <i className="fas fa-trophy me-1"></i>
                      Lihat Pemenang
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Memuat detail paket...</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            <i className="fas fa-times me-1"></i>Tutup
          </Button>
          {selectedResult && selectedResult.url_detail && selectedResult.url_detail !== '#' && (
            <Button variant="primary" href={selectedResult.url_detail} target="_blank">
              <i className="fas fa-external-link-alt me-1"></i>
              Buka di SPSE
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default VendorSearch;