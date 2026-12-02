
import React, { useState, useEffect, useRef } from 'react';
import { 
  Container, Row, Col, Card, Form, Button, 
  Alert, Badge, Spinner, Table, InputGroup,
  ProgressBar, Modal, Dropdown
} from 'react-bootstrap';
import { useApi } from '../contexts/ApiContext';
import { useAuth } from '../auth/AuthContext';
import { trackPageView, trackSearch } from '../utils/analytics';
import { KEYWORD_EXAMPLES } from '../utils/constants';

const NasionalPage = () => {
  const { searchPackage, exportData, backendStatus, checkBackendConnection, saveSearch } = useApi();
  const { isAuthenticated } = useAuth();
  
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    tahun: '2026',
    limit: 10
  });
  
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saveModal, setSaveModal] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [searchProgress, setSearchProgress] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [detailModal, setDetailModal] = useState(false);
  
  // Tahun options
  const tahunOptions = ['2026', '2025', '2024', '2023'];
  
  // Kategori options
  const kategoriOptions = [
    { value: '', label: 'Semua Kategori', icon: 'bi-grid' },
    { value: 'jalan', label: 'Jalan & Jembatan', icon: 'bi-road' },
    { value: 'gedung', label: 'Gedung & Bangunan', icon: 'bi-building' },
    { value: 'konsultan', label: 'Konsultan', icon: 'bi-person-badge' },
    { value: 'alat', label: 'Alat & Mesin', icon: 'bi-tools' }
  ];

  useEffect(() => {
    trackPageView('Paket Nasional Search Page');
    
    // Load from URL params if any
    const params = new URLSearchParams(window.location.search);
    const keywordParam = params.get('keyword');
    const tahunParam = params.get('tahun');
    
    if (keywordParam) {
      setSearchParams(prev => ({
        ...prev,
        keyword: keywordParam,
        tahun: tahunParam || '2026'
      }));
      
      // Auto search if keyword param exists
      setTimeout(() => {
        handleSearch();
      }, 500);
    }
  }, []);

  const handleParamChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const showToast = (message, type = 'info') => {
    console.log(`[${type.toUpperCase()}] ${message}`);
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('showToast', {
        detail: { message, type }
      });
      window.dispatchEvent(event);
    }
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    
    if (!searchParams.keyword.trim()) {
      setError('Masukkan kata kunci pencarian');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSearchResults([]);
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

      // Check backend connection first
      const connectionResult = await checkBackendConnection();
      
      let results;
      if (!connectionResult.connected) {
        // Use demo data if backend not connected
        results = generateDemoPaketData(searchParams.keyword, searchParams.tahun);
        showToast(`Backend tidak terhubung. Menggunakan data demo untuk "${searchParams.keyword}"`, 'warning');
      } else {
        // Use real API
        results = await searchPackage(
          searchParams.keyword,
          searchParams.tahun,
          searchParams.limit
        );
      }
      
      clearInterval(progressInterval);
      setSearchProgress(100);
      
      // Check if results are demo data
      const isDemoData = results.length > 0 && results[0].confidence === 'demo';
      
      setSearchResults(results);
      
      if (isDemoData) {
        showToast(`Menggunakan data demo untuk "${searchParams.keyword}". Server SPSE mungkin lambat.`, 'warning');
      } else {
        showToast(`Ditemukan ${results.length} hasil untuk "${searchParams.keyword}"`, 'success');
      }
      
      // Track analytics
      if (isAuthenticated) {
        trackSearch('paket', searchParams.keyword, results.length);
      }
      
      // Update URL
      const params = new URLSearchParams({
        keyword: searchParams.keyword,
        tahun: searchParams.tahun
      });
      window.history.replaceState({}, '', `?${params.toString()}`);
      
    } catch (err) {
      setError(err.message || 'Gagal melakukan pencarian. Menggunakan data demo...');
      console.error('Search error:', err);
      
      // Fallback to demo data
      const demoData = generateDemoPaketData(searchParams.keyword, searchParams.tahun);
      setSearchResults(demoData);
      showToast(`Menggunakan data demo untuk "${searchParams.keyword}"`, 'warning');
    } finally {
      setTimeout(() => {
        setLoading(false);
        setSearchProgress(0);
      }, 500);
    }
  };

  const generateDemoPaketData = (keyword, tahun) => {
    const demoData = [];
    const lpseList = [
      { kode: 'pu', nama: 'Kementerian PU' },
      { kode: 'kemenkeu', nama: 'Kementerian Keuangan' },
      { kode: 'jabarprov', nama: 'Pemerintah Provinsi Jawa Barat' },
      { kode: 'nasional', nama: 'SPSE Nasional' }
    ];
    
    for (let i = 0; i < 8; i++) {
      const lpse = lpseList[i % lpseList.length];
      const nilai = 100 + Math.floor(Math.random() * 900);
      
      demoData.push({
        no: i + 1,
        kode_tender: `${lpse.kode.toUpperCase()}-${tahun}-${String(i+1).padStart(3, '0')}`,
        nama_paket: `Paket ${keyword} ${tahun} - Proyek ${i+1}`,
        nilai_pagu: `Rp ${nilai} M`,
        tanggal: `${i+15} Januari ${tahun}`,
        tahun: tahun,
        lpse: lpse.kode,
        lpse_nama: lpse.nama,
        satuan_kerja: i % 2 === 0 ? 'Ditjen Bina Marga' : 'Ditjen Cipta Karya',
        url_detail: '#',
        confidence: 'demo',
        metode_pengadaan: i % 3 === 0 ? 'Pengadaan Langsung' : 'Tender Umum'
      });
    }
    
    return demoData;
  };

  const handleExport = async () => {
    if (searchResults.length === 0) return;
    
    try {
      await exportData('paket', {
        keyword: searchParams.keyword,
        tahun: searchParams.tahun
      });
      showToast('Data berhasil diexport ke CSV', 'success');
    } catch (err) {
      setError('Gagal export data');
    }
  };

  const handleSaveSearch = async () => {
    if (!isAuthenticated) {
      setError('Silakan login untuk menyimpan pencarian');
      return;
    }
    
    try {
      await saveSearch(
        'paket',
        searchParams.keyword,
        {
          keyword: searchParams.keyword,
          tahun: searchParams.tahun,
          limit: searchParams.limit
        },
        searchResults.length,
        saveNote
      );
      
      setSaveModal(false);
      setSaveNote('');
      showToast('Pencarian berhasil disimpan', 'success');
    } catch (err) {
      setError('Gagal menyimpan pencarian');
    }
  };

  const handleViewDetail = (pkg) => {
    setSelectedPackage(pkg);
    setDetailModal(true);
  };

  const handleCopyCode = (kode) => {
    navigator.clipboard.writeText(kode)
      .then(() => showToast('Kode tender disalin!', 'success'))
      .catch(() => showToast('Gagal menyalin kode', 'danger'));
  };

  const getLPSEBadgeColor = (lpseKode) => {
    const colors = {
      'pu': 'primary',
      'kemenkeu': 'success',
      'jabarprov': 'warning',
      'nasional': 'info'
    };
    return colors[lpseKode] || 'secondary';
  };

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="header-gradient mb-4 p-4 rounded" style={{
        background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        <Row className="align-items-center">
          <Col md={8}>
            <h1 className="display-6 fw-bold text-white mb-2">
              <i className="bi bi-search me-3"></i>Cari Paket Tender Nasional
            </h1>
            <p className="lead mb-0 text-white opacity-90">
              Temukan paket pengadaan dari semua LPSE Indonesia secara bersamaan
            </p>
          </Col>
          <Col md={4} className="text-md-end">
            <Badge bg="light" text="dark" className="fs-6">
              <i className="bi bi-database me-1"></i>2023-2026
            </Badge>
            <Badge bg="success" className="ms-2 fs-6">
              <i className="bi bi-server me-1"></i>8 LPSE
            </Badge>
          </Col>
        </Row>
      </div>

      {/* Backend Status */}
      {backendStatus !== 'connected' && (
        <Alert variant="warning" className="mb-4">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Backend tidak terhubung.</strong> Pencarian akan menggunakan data demo.
          Pastikan backend Python berjalan di <code>http://localhost:5000</code>
        </Alert>
      )}

      {/* Search Form */}
      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>
                    <i className="bi bi-search me-2"></i>
                    Kata Kunci Pencarian
                  </Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="Contoh: Jalan, Jembatan, Gedung, Konsultan"
                      value={searchParams.keyword}
                      onChange={(e) => handleParamChange('keyword', e.target.value)}
                      required
                    />
                    <Button variant="outline-secondary" onClick={() => {
                      const keywords = ['Jalan', 'Gedung', 'Jembatan', 'Konsultan'];
                      const randomKeyword = keywords[Math.floor(Math.random() * keywords.length)];
                      handleParamChange('keyword', randomKeyword);
                    }}>
                      <i className="bi bi-shuffle"></i>
                    </Button>
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Masukkan kata kunci untuk mencari paket tender
                  </Form.Text>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group>
                  <Form.Label>
                    <i className="bi bi-calendar me-2"></i>
                    Tahun
                  </Form.Label>
                  <Dropdown>
                    <Dropdown.Toggle variant="outline-success" className="w-100 text-start">
                      <i className="bi bi-calendar-check me-2"></i>
                      {searchParams.tahun}
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="w-100">
                      {tahunOptions.map(year => (
                        <Dropdown.Item 
                          key={year}
                          onClick={() => handleParamChange('tahun', year)}
                          active={searchParams.tahun === year}
                        >
                          {year} {year === '2026' && '🎉'}
                        </Dropdown.Item>
                      ))}
                    </Dropdown.Menu>
                  </Dropdown>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group>
                  <Form.Label>
                    <i className="bi bi-filter me-2"></i>
                    Kategori
                  </Form.Label>
                  <Dropdown>
                    <Dropdown.Toggle variant="outline-info" className="w-100 text-start">
                      <i className="bi bi-grid me-2"></i>
                      Semua Kategori
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="w-100">
                      {kategoriOptions.map(kategori => (
                        <Dropdown.Item 
                          key={kategori.value}
                          onClick={() => handleParamChange('kategori', kategori.value)}
                          active={searchParams.kategori === kategori.value}
                        >
                          <i className={`bi ${kategori.icon} me-2`}></i>
                          {kategori.label}
                        </Dropdown.Item>
                      ))}
                    </Dropdown.Menu>
                  </Dropdown>
                </Form.Group>
              </Col>
              
              <Col md={12}>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <Form.Group className="mb-0">
                      <Form.Label className="me-3">
                        <i className="bi bi-sliders me-2"></i>
                        Jumlah Hasil:
                      </Form.Label>
                      <div className="d-inline-flex align-items-center">
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => handleParamChange('limit', Math.max(5, searchParams.limit - 5))}
                          disabled={searchParams.limit <= 5}
                        >
                          <i className="bi bi-dash"></i>
                        </Button>
                        <span className="mx-3 fw-bold">{searchParams.limit}</span>
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => handleParamChange('limit', searchParams.limit + 5)}
                          disabled={searchParams.limit >= 50}
                        >
                          <i className="bi bi-plus"></i>
                        </Button>
                      </div>
                    </Form.Group>
                  </div>
                  
                  <div className="d-flex gap-2">
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => {
                        setSearchParams({
                          keyword: '',
                          tahun: '2026',
                          limit: 10
                        });
                        setSearchResults([]);
                        setError(null);
                        window.history.replaceState({}, '', '/nasional');
                      }}
                    >
                      <i className="bi bi-arrow-clockwise me-2"></i>
                      Reset
                    </Button>
                    
                    <Button 
                      variant="success" 
                      type="submit"
                      disabled={loading || !searchParams.keyword.trim()}
                    >
                      {loading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Mencari...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-search me-2"></i>
                          Cari Paket
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Col>
            </Row>
          </Form>

          {/* Quick Examples */}
          <div className="mt-4 pt-3 border-top">
            <Form.Label className="fw-bold mb-3">
              <i className="bi bi-lightning me-2"></i>
              Contoh Kata Kunci Populer
            </Form.Label>
            <div className="d-flex flex-wrap gap-2">
              {KEYWORD_EXAMPLES.map((keyword, index) => (
                <Button
                  key={index}
                  variant="outline-success"
                  size="sm"
                  onClick={() => {
                    handleParamChange('keyword', keyword);
                    setTimeout(handleSearch, 100);
                  }}
                  disabled={loading}
                >
                  <i className="bi bi-hash me-1"></i>{keyword}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Search Progress */}
          {loading && (
            <div className="mt-3">
              <ProgressBar 
                now={searchProgress} 
                label={`${searchProgress}%`}
                variant="success"
                animated
                striped
                className="mb-2"
              />
              <small className="text-muted d-flex align-items-center">
                <Spinner animation="border" size="sm" className="me-2" />
                Mencari tahun {searchParams.tahun} di 8 LPSE Indonesia...
              </small>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Error Display */}
      {error && !loading && (
        <Alert variant="danger" className="mb-4" dismissible onClose={() => setError(null)}>
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Error
          </Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}

      {/* Search Results */}
      {!loading && searchResults.length > 0 && (
        <Card className="shadow-sm mb-4">
          <Card.Header className="bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0">
                  <i className="bi bi-list-check me-2"></i>
                  Hasil Pencarian: "{searchParams.keyword}"
                </h5>
                <small className="text-muted">
                  Tahun: {searchParams.tahun} • {searchResults.length} paket ditemukan
                  {searchResults[0]?.confidence === 'demo' && ' • Data Demo'}
                </small>
              </div>
              
              <div className="d-flex gap-2">
                <Button 
                  variant="outline-success" 
                  size="sm"
                  onClick={handleExport}
                  disabled={searchResults.length === 0}
                >
                  <i className="bi bi-file-earmark-arrow-down me-2"></i>
                  Export CSV
                </Button>
                
                <Button 
                  variant="outline-warning" 
                  size="sm"
                  onClick={() => setSaveModal(true)}
                  disabled={!isAuthenticated}
                >
                  <i className="bi bi-bookmark me-2"></i>
                  Simpan Pencarian
                </Button>
              </div>
            </div>
          </Card.Header>
          
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: '5%' }}>No</th>
                    <th style={{ width: '10%' }}>Tahun</th>
                    <th style={{ width: '15%' }}>LPSE</th>
                    <th style={{ width: '12%' }}>Kode Tender</th>
                    <th style={{ width: '30%' }}>Nama Paket</th>
                    <th style={{ width: '12%' }}>Nilai</th>
                    <th style={{ width: '10%' }}>Satuan Kerja</th>
                    <th style={{ width: '6%' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((item, index) => (
                    <tr key={`${item.kode_tender}-${index}`}>
                      <td className="fw-bold">{item.no || index + 1}</td>
                      <td>
                        <Badge bg={item.tahun === '2026' ? 'info' : 'secondary'}>
                          {item.tahun}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className="bi bi-building me-2"></i>
                          <span className="fw-bold">{item.lpse_nama}</span>
                        </div>
                      </td>
                      <td>
                        <code className="text-primary">{item.kode_tender}</code>
                      </td>
                      <td>
                        <div>
                          <strong>{item.nama_paket}</strong>
                          {item.metode_pengadaan && (
                            <div className="text-muted small">
                              <i className="bi bi-tag me-1"></i>
                              {item.metode_pengadaan}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="fw-bold text-success">
                        {item.nilai_pagu}
                      </td>
                      <td>
                        <div className="text-primary small">
                          <i className="bi bi-briefcase me-1"></i>
                          {item.satuan_kerja}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button 
                            size="sm" 
                            variant="outline-success"
                            onClick={() => handleViewDetail(item)}
                            title="Lihat detail"
                          >
                            <i className="bi bi-eye"></i>
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                            href={item.url_detail}
                            target="_blank"
                            disabled={!item.url_detail || item.url_detail === '#'}
                            title="Buka di SPSE"
                          >
                            <i className="bi bi-box-arrow-up-right"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
          
          <Card.Footer className="bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <Badge bg="success" className="me-2">
                  <i className="bi bi-check-circle me-1"></i>
                  Data Real: {searchResults.filter(r => r.confidence !== 'demo').length}
                </Badge>
                <Badge bg="secondary" className="me-2">
                  <i className="bi bi-info-circle me-1"></i>
                  Data Demo: {searchResults.filter(r => r.confidence === 'demo').length}
                </Badge>
              </div>
              <small className="text-muted">
                Terakhir diperbarui: {new Date().toLocaleTimeString('id-ID')}
              </small>
            </div>
          </Card.Footer>
        </Card>
      )}

      {/* Empty State */}
      {!loading && searchResults.length === 0 && searchParams.keyword && (
        <Card className="text-center py-5 mb-4">
          <Card.Body>
            <div className="mb-4">
              <i className="bi bi-search fa-4x text-muted mb-3"></i>
              <h4>Tidak ada hasil ditemukan</h4>
              <p className="text-muted">
                Tidak ditemukan paket untuk kata kunci <strong>"{searchParams.keyword}"</strong> 
                pada tahun {searchParams.tahun}.
              </p>
            </div>
            <div className="d-flex justify-content-center gap-3">
              <Button variant="outline-success" onClick={handleSearch}>
                <i className="bi bi-arrow-repeat me-2"></i>
                Coba Lagi
              </Button>
              <Button variant="outline-info" onClick={() => {
                handleParamChange('tahun', '2025');
                setTimeout(handleSearch, 100);
              }}>
                <i className="bi bi-calendar me-2"></i>
                Coba Tahun 2025
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Tips */}
      <Alert variant="info">
        <h6><i className="bi bi-lightbulb me-2"></i>Tips Pencarian Paket:</h6>
        <ul className="mb-0">
          <li>Gunakan kata kunci umum untuk hasil yang lebih banyak</li>
          <li>Coba tahun berbeda jika tidak menemukan hasil</li>
          <li>Data tahun 2026 adalah data terbaru yang tersedia</li>
          <li>Simpan pencarian untuk akses cepat di kemudian hari</li>
          <li>Backend harus terhubung untuk data real-time dari SPSE</li>
        </ul>
      </Alert>

      {/* Popular Keywords */}
      <Card className="mt-4">
        <Card.Body>
          <Card.Title>
            <i className="bi bi-star me-2"></i>
            Kata Kunci Populer
          </Card.Title>
          <Row>
            {['Jalan', 'Jembatan', 'Gedung', 'Konsultan', 'Alat Berat', 'Material', 'Konstruksi', 'Pengawasan'].map(keyword => (
              <Col key={keyword} sm={6} md={4} lg={3} className="mb-2">
                <Button 
                  variant="outline-success" 
                  className="w-100"
                  onClick={() => {
                    handleParamChange('keyword', keyword);
                    setTimeout(handleSearch, 100);
                  }}
                >
                  {keyword}
                </Button>
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>

      {/* Save Search Modal */}
      <Modal show={saveModal} onHide={() => setSaveModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-bookmark me-2"></i>
            Simpan Pencarian
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Kata Kunci</Form.Label>
              <Form.Control type="text" value={searchParams.keyword} readOnly />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Parameter Pencarian</Form.Label>
              <div className="border rounded p-3 bg-light">
                <div className="mb-2">
                  <strong>Tahun:</strong> {searchParams.tahun}
                </div>
                <div>
                  <strong>Jumlah Hasil:</strong> {searchResults.length}
                </div>
              </div>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Catatan (Opsional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Tambahkan catatan untuk pencarian ini..."
                value={saveNote}
                onChange={(e) => setSaveNote(e.target.value)}
                maxLength={200}
              />
              <Form.Text className="text-muted">
                Maksimal 200 karakter
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setSaveModal(false)}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSaveSearch}>
            <i className="bi bi-save me-2"></i>
            Simpan
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={detailModal} onHide={() => setDetailModal(false)} size="lg">
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>
            <i className="bi bi-info-circle me-2"></i>
            Detail Paket Tender
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPackage ? (
            <div>
              <h5 className="mb-3">{selectedPackage.nama_paket}</h5>
              
              <Row className="mb-3">
                <Col md={6}>
                  <div className="mb-3">
                    <strong><i className="bi bi-hashtag me-2"></i>Kode Tender:</strong>
                    <div className="mt-1">
                      <code className="bg-light p-2 rounded d-block">
                        {selectedPackage.kode_tender}
                      </code>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="bi bi-calendar-alt me-2"></i>Tahun:</strong>
                    <div className="mt-1">
                      <Badge bg={selectedPackage.tahun === '2026' ? 'info' : 'secondary'}>
                        {selectedPackage.tahun}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="bi bi-building me-2"></i>LPSE:</strong>
                    <div className="mt-1">
                      <Badge bg={getLPSEBadgeColor(selectedPackage.lpse)}>
                        {selectedPackage.lpse_nama}
                      </Badge>
                    </div>
                  </div>
                </Col>
                
                <Col md={6}>
                  <div className="mb-3">
                    <strong><i className="bi bi-cash-stack me-2"></i>Nilai Pagu:</strong>
                    <div className="mt-1">
                      <h4 className="fw-bold text-success">
                        {selectedPackage.nilai_pagu}
                      </h4>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <strong><i className="bi bi-briefcase me-2"></i>Satuan Kerja:</strong>
                    <div className="mt-1">
                      {selectedPackage.satuan_kerja}
                    </div>
                  </div>
                  
                  {selectedPackage.metode_pengadaan && (
                    <div className="mb-3">
                      <strong><i className="bi bi-tag me-2"></i>Metode Pengadaan:</strong>
                      <div className="mt-1">
                        {selectedPackage.metode_pengadaan}
                      </div>
                    </div>
                  )}
                </Col>
              </Row>
              
              <div className="mt-4">
                <h6 className="border-bottom pb-2">Informasi Tambahan</h6>
                <p className="mb-2">
                  <strong>Status Data:</strong>
                  {' '}
                  <Badge bg={selectedPackage.confidence !== 'demo' ? 'success' : 'warning'}>
                    {selectedPackage.confidence !== 'demo' ? 'Data Real' : 'Data Demo'}
                  </Badge>
                </p>
                
                <p className="mb-2">
                  <strong>Tanggal:</strong> {selectedPackage.tanggal}
                </p>
                
                <p className="mb-0">
                  <strong>URL SPSE:</strong>
                  {' '}
                  {selectedPackage.url_detail && selectedPackage.url_detail !== '#' ? (
                    <a 
                      href={selectedPackage.url_detail} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-decoration-none"
                    >
                      <i className="bi bi-box-arrow-up-right me-1"></i>
                      Buka di SPSE
                    </a>
                  ) : (
                    <span className="text-muted">Tidak tersedia</span>
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <Spinner animation="border" variant="success" />
              <p className="mt-3">Memuat detail paket...</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDetailModal(false)}>
            <i className="bi bi-x me-1"></i>Tutup
          </Button>
          {selectedPackage && selectedPackage.url_detail && selectedPackage.url_detail !== '#' && (
            <Button variant="primary" href={selectedPackage.url_detail} target="_blank">
              <i className="bi bi-box-arrow-up-right me-1"></i>
              Buka di SPSE
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default NasionalPage;
