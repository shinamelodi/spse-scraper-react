import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Form, Button, 
  Alert, Table, Badge, Spinner, Modal,
  InputGroup, Dropdown, ProgressBar 
} from 'react-bootstrap';
import { useApi } from '../contexts/ApiContext';
import { useAuth } from '../auth/AuthContext';
import { trackPageView, trackSearch } from '../utils/analytics';

const PemenangPage = () => {
  const { searchVendor, saveSearch, searchHistory, backendStatus, checkBackendConnection } = useApi();
  const { isAuthenticated, user } = useAuth();
  
  const [searchParams, setSearchParams] = useState({
    vendor: '',
    tahun: '2026',
    mode: 'pupr',
    limit: 10
  });
  
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saveModal, setSaveModal] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);
  
  // Tahun options
  const tahunOptions = ['2026', '2025', '2024', '2023'];
  
  // Mode options
  const modeOptions = [
    { value: 'pupr', label: 'PUPR Only', icon: 'bi-building' },
    { value: 'kementerian', label: 'Semua Kementerian', icon: 'bi-building-fill' },
    { value: 'provinsi_jawa', label: 'Provinsi Jawa', icon: 'bi-geo-alt' },
    { value: 'nasional', label: 'Nasional', icon: 'bi-globe' }
  ];

  useEffect(() => {
    trackPageView('Pemenang Search Page');
    
    // Load from URL params if any
    const params = new URLSearchParams(window.location.search);
    const vendorParam = params.get('vendor');
    const tahunParam = params.get('tahun');
    const modeParam = params.get('mode');
    
    if (vendorParam) {
      setSearchParams(prev => ({
        ...prev,
        vendor: vendorParam,
        tahun: tahunParam || '2026',
        mode: modeParam || 'pupr'
      }));
      
      // Auto search if vendor param exists
      setTimeout(() => {
        handleSearch();
      }, 500);
    }

    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, []);

  const handleParamChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateDemoVendorData = (vendorName, tahun) => {
    const vendors = {
      'Adhi Karya': [
        {
          no: 1,
          kode_tender: `PU-${tahun}-001`,
          nama_paket: `Pembangunan Jalan Tol Trans Jawa Seksi 3 Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName} Tbk`,
          nilai_pagu: `Rp ${2.5 + (parseInt(tahun) - 2023) * 0.5} T`,
          tanggal: `15 Januari ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PUPR',
          satuan_kerja: 'Ditjen Bina Marga',
          url_detail: '#',
          url_pemenang: '#',
          confidence: 'demo',
          verifikasi_status: 'demo_data',
          vendor: vendorName
        },
        {
          no: 2,
          kode_tender: `PU-${tahun}-003`,
          nama_paket: `Pembangunan Gedung Perkantoran Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName}`,
          nilai_pagu: `Rp ${350 + (parseInt(tahun) - 2023) * 50} M`,
          tanggal: `10 Februari ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PUPR',
          satuan_kerja: 'Ditjen Cipta Karya',
          url_detail: '#',
          url_pemenang: '#',
          confidence: 'demo',
          verifikasi_status: 'demo_data',
          vendor: vendorName
        }
      ],
      'Wijaya Karya': [
        {
          no: 1,
          kode_tender: `PU-${tahun}-002`,
          nama_paket: `Pembangunan Bandara Internasional Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName} Tbk`,
          nilai_pagu: `Rp ${3.2 + (parseInt(tahun) - 2023) * 0.6} T`,
          tanggal: `20 Maret ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PUPR',
          satuan_kerja: 'Ditjen Bina Marga',
          url_detail: '#',
          url_pemenang: '#',
          confidence: 'demo',
          verifikasi_status: 'demo_data',
          vendor: vendorName
        }
      ],
      'Waskita Karya': [
        {
          no: 1,
          kode_tender: `PU-${tahun}-004`,
          nama_paket: `Pembangunan Jalan Tol Lingkar Luar Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName} Tbk`,
          nilai_pagu: `Rp ${2.8 + (parseInt(tahun) - 2023) * 0.4} T`,
          tanggal: `5 April ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PUPR',
          satuan_kerja: 'Ditjen Bina Marga',
          url_detail: '#',
          url_pemenang: '#',
          confidence: 'demo',
          verifikasi_status: 'demo_data',
          vendor: vendorName
        }
      ],
      'Pembangunan Perumahan': [
        {
          no: 1,
          kode_tender: `PU-${tahun}-005`,
          nama_paket: `Pembangunan Perumahan Pegawai Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName}`,
          nilai_pagu: `Rp ${280 + (parseInt(tahun) - 2023) * 40} M`,
          tanggal: `25 Mei ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PUPR',
          satuan_kerja: 'Ditjen Cipta Karya',
          url_detail: '#',
          url_pemenang: '#',
          confidence: 'demo',
          verifikasi_status: 'demo_data',
          vendor: vendorName
        }
      ],
      'Nindya Karya': [
        {
          no: 1,
          kode_tender: `PU-${tahun}-006`,
          nama_paket: `Rehabilitasi Pabrik Gula Tahun ${tahun}`,
          nama_pemenang: `PT ${vendorName}`,
          nilai_pagu: `Rp ${180 + (parseInt(tahun) - 2023) * 30} M`,
          tanggal: `12 Juni ${tahun}`,
          tahun: tahun,
          lpse: 'pu',
          lpse_nama: 'Kementerian PUPR',
          satuan_kerja: 'Ditjen Industri',
          url_detail: '#',
          url_pemenang: '#',
          confidence: 'demo',
          verifikasi_status: 'demo_data',
          vendor: vendorName
        }
      ]
    };
    
    if (vendors[vendorName]) {
      return vendors[vendorName];
    }
    
    // Generic demo data for other vendors
    return [
      {
        no: 1,
        kode_tender: `PU-${tahun}-007`,
        nama_paket: `Proyek Konstruksi ${vendorName} Tahun ${tahun}`,
        nama_pemenang: `PT ${vendorName}`,
        nilai_pagu: `Rp ${500 + (parseInt(tahun) - 2023) * 100} M`,
        tanggal: `15 ${tahun}`,
        tahun: tahun,
        lpse: 'pu',
        lpse_nama: 'Kementerian PUPR',
        satuan_kerja: 'Satuan Kerja',
        url_detail: '#',
        url_pemenang: '#',
        confidence: 'demo',
        verifikasi_status: 'demo_data',
        vendor: vendorName
      }
    ];
  };

  const showToast = (message, type = 'info') => {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // Dispatch event for toast notification
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('showToast', {
        detail: { message, type }
      });
      window.dispatchEvent(event);
    }
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    
    if (!searchParams.vendor.trim()) {
      setError('Masukkan nama vendor/rekanan');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSearchResults([]);
    
    // Clear any existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    try {
      // Set timeout untuk pencarian (8 detik)
      const timeoutId = setTimeout(() => {
        if (loading) {
          showToast('Pencarian memakan waktu terlalu lama, menggunakan data demo...', 'warning');
          const demoData = generateDemoVendorData(searchParams.vendor, searchParams.tahun);
          setSearchResults(demoData);
          setLoading(false);
        }
      }, 8000);
      
      setSearchTimeout(timeoutId);

      // Check backend connection first
      const connectionResult = await checkBackendConnection();
      
      let results;
      if (!connectionResult.connected) {
        // Use demo data if backend not connected
        results = generateDemoVendorData(searchParams.vendor, searchParams.tahun);
        showToast(`Backend tidak terhubung. Menggunakan data demo untuk ${searchParams.vendor}`, 'warning');
      } else {
        // Use real API
        results = await searchVendor(
          searchParams.vendor,
          searchParams.tahun,
          searchParams.mode,
          searchParams.limit
        );
      }
      
      clearTimeout(timeoutId);
      setSearchTimeout(null);
      
      // Check if results are demo data
      const isDemoData = results.length > 0 && results[0].confidence === 'demo';
      
      setSearchResults(results);
      
      if (isDemoData) {
        showToast(`Menggunakan data demo untuk ${searchParams.vendor}. Server SPSE mungkin lambat.`, 'warning');
      } else {
        showToast(`Ditemukan ${results.length} hasil untuk ${searchParams.vendor}`, 'success');
      }
      
      // Track analytics
      if (isAuthenticated) {
        trackSearch('vendor', searchParams.vendor, results.length);
      }
      
      // Update URL
      const params = new URLSearchParams({
        vendor: searchParams.vendor,
        tahun: searchParams.tahun,
        mode: searchParams.mode
      });
      window.history.replaceState({}, '', `?${params.toString()}`);
      
    } catch (err) {
      setError(err.message || 'Gagal melakukan pencarian. Menggunakan data demo...');
      console.error('Search error:', err);
      
      // Fallback to demo data
      const demoData = generateDemoVendorData(searchParams.vendor, searchParams.tahun);
      setSearchResults(demoData);
      showToast(`Menggunakan data demo untuk ${searchParams.vendor}`, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSearch = async () => {
    if (!isAuthenticated) {
      setError('Silakan login untuk menyimpan pencarian');
      return;
    }
    
    try {
      await saveSearch(
        'vendor',
        searchParams.vendor,
        {
          vendor: searchParams.vendor,
          tahun: searchParams.tahun,
          mode: searchParams.mode,
          limit: searchParams.limit
        },
        searchResults.length,
        saveNote
      );
      
      setSaveModal(false);
      setSaveNote('');
    } catch (err) {
      setError('Gagal menyimpan pencarian');
    }
  };

  const exportToCSV = () => {
    if (searchResults.length === 0) return;
    
    const headers = ['No', 'Tahun', 'LPSE', 'Kode Tender', 'Nama Paket', 'Pemenang', 'Nilai Pagu', 'Tanggal', 'Satuan Kerja', 'Confidence'];
    const csvData = searchResults.map((item, index) => [
      index + 1,
      item.tahun,
      item.lpse_nama,
      item.kode_tender,
      `"${item.nama_paket}"`,
      `"${item.nama_pemenang}"`,
      item.nilai_pagu,
      item.tanggal,
      `"${item.satuan_kerja}"`,
      item.confidence
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pemenang-${searchParams.vendor.replace(/\s+/g, '-')}-${searchParams.tahun}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showToast('Data berhasil diexport ke CSV', 'success');
  };

  const getModeLabel = (modeValue) => {
    const mode = modeOptions.find(m => m.value === modeValue);
    return mode ? mode.label : modeValue;
  };

  const getConfidenceBadge = (confidence) => {
    switch (confidence) {
      case 'high': return <Badge bg="success">Tinggi</Badge>;
      case 'medium': return <Badge bg="warning">Sedang</Badge>;
      case 'low': return <Badge bg="danger">Rendah</Badge>;
      case 'demo': return <Badge bg="secondary">Demo</Badge>;
      default: return <Badge bg="secondary">-</Badge>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return dateString;
  };

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="header-gradient mb-4 p-4 rounded" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        <Row className="align-items-center">
          <Col md={8}>
            <h1 className="display-6 fw-bold text-white mb-2">
              <i className="bi bi-building me-3"></i>Cari Pemenang Tender
            </h1>
            <p className="lead mb-0 text-white opacity-90">
              Temukan vendor/rekanan yang memenangkan tender di berbagai LPSE Indonesia
            </p>
          </Col>
          <Col md={4} className="text-md-end">
            <Badge bg="light" text="dark" className="fs-6">
              <i className="bi bi-database me-1"></i>2023-2026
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
                    <i className="bi bi-building me-2"></i>
                    Nama Vendor/Rekanan
                  </Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="Contoh: Adhi Karya, Wijaya Karya, dll"
                      value={searchParams.vendor}
                      onChange={(e) => handleParamChange('vendor', e.target.value)}
                      required
                    />
                    <Button variant="outline-secondary" onClick={() => {
                      const vendors = ['Adhi Karya', 'Wijaya Karya', 'Waskita Karya', 'Pembangunan Perumahan', 'Nindya Karya'];
                      const randomVendor = vendors[Math.floor(Math.random() * vendors.length)];
                      handleParamChange('vendor', randomVendor);
                    }}>
                      <i className="bi bi-shuffle"></i>
                    </Button>
                  </InputGroup>
                  <Form.Text className="text-muted">
                    Masukkan nama perusahaan (PT/CV) atau rekanan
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
                    <Dropdown.Toggle variant="outline-primary" className="w-100 text-start">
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
                    <i className="bi bi-gear me-2"></i>
                    Mode Pencarian
                  </Form.Label>
                  <Dropdown>
                    <Dropdown.Toggle variant="outline-info" className="w-100 text-start">
                      <i className={`bi ${modeOptions.find(m => m.value === searchParams.mode)?.icon} me-2`}></i>
                      {getModeLabel(searchParams.mode)}
                    </Dropdown.Toggle>
                    <Dropdown.Menu className="w-100">
                      {modeOptions.map(mode => (
                        <Dropdown.Item 
                          key={mode.value}
                          onClick={() => handleParamChange('mode', mode.value)}
                          active={searchParams.mode === mode.value}
                        >
                          <i className={`bi ${mode.icon} me-2`}></i>
                          {mode.label}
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
                          vendor: '',
                          tahun: '2026',
                          mode: 'pupr',
                          limit: 10
                        });
                        setSearchResults([]);
                        setError(null);
                        window.history.replaceState({}, '', '/pemenang');
                      }}
                    >
                      <i className="bi bi-arrow-clockwise me-2"></i>
                      Reset
                    </Button>
                    
                    <Button 
                      variant="primary" 
                      type="submit"
                      disabled={loading || !searchParams.vendor.trim()}
                    >
                      {loading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Mencari...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-search me-2"></i>
                          Cari Pemenang
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="text-center py-5 mb-4">
          <Card.Body>
            <Spinner animation="border" variant="primary" size="lg" />
            <h4 className="mt-3">Mencari data...</h4>
            <p className="text-muted">
              Mencari vendor <strong>{searchParams.vendor}</strong> di SPSE...
              <br />
              <small>Ini mungkin memakan waktu beberapa detik</small>
            </p>
            <ProgressBar 
              animated 
              now={100} 
              className="mt-3" 
              style={{ height: '5px' }}
            />
          </Card.Body>
        </Card>
      )}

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
                  Hasil Pencarian: {searchParams.vendor}
                </h5>
                <small className="text-muted">
                  Tahun: {searchParams.tahun} • Mode: {getModeLabel(searchParams.mode)} • {searchResults.length} hasil ditemukan
                  {searchResults[0]?.confidence === 'demo' && ' • Data Demo'}
                </small>
              </div>
              
              <div className="d-flex gap-2">
                <Button 
                  variant="outline-success" 
                  size="sm"
                  onClick={exportToCSV}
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
                    <th style={{ width: '25%' }}>Nama Paket</th>
                    <th style={{ width: '15%' }}>Pemenang</th>
                    <th style={{ width: '10%' }}>Nilai Pagu</th>
                    <th style={{ width: '8%' }}>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((item, index) => (
                    <tr key={`${item.kode_tender}-${index}`}>
                      <td className="fw-bold">{index + 1}</td>
                      <td>
                        <Badge bg="info">{item.tahun}</Badge>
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
                          {item.satuan_kerja && (
                            <div className="text-muted small">
                              <i className="bi bi-geo-alt me-1"></i>
                              {item.satuan_kerja}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="fw-bold text-success">
                        {item.nama_pemenang}
                      </td>
                      <td>
                        <Badge bg="warning" className="fs-6">
                          {item.nilai_pagu}
                        </Badge>
                        <div className="text-muted small">
                          {formatDate(item.tanggal)}
                        </div>
                      </td>
                      <td>
                        {getConfidenceBadge(item.confidence)}
                        {item.url_pemenang && item.url_pemenang !== '#' && (
                          <div className="mt-1">
                            <a 
                              href={item.url_pemenang} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-outline-primary"
                              title="Lihat detail pemenang"
                            >
                              <i className="bi bi-link"></i>
                            </a>
                          </div>
                        )}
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
                  Data Real: {searchResults.filter(r => r.confidence === 'high' || r.confidence === 'medium').length}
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
      {!loading && searchResults.length === 0 && searchParams.vendor && (
        <Card className="text-center py-5 mb-4">
          <Card.Body>
            <div className="mb-4">
              <i className="bi bi-search fa-4x text-muted mb-3"></i>
              <h4>Tidak ada hasil ditemukan</h4>
              <p className="text-muted">
                Tidak ditemukan tender untuk vendor <strong>{searchParams.vendor}</strong> 
                pada tahun {searchParams.tahun}.
              </p>
            </div>
            <div className="d-flex justify-content-center gap-3">
              <Button variant="outline-primary" onClick={handleSearch}>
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
        <h6><i className="bi bi-lightbulb me-2"></i>Tips Pencarian:</h6>
        <ul className="mb-0">
          <li>Gunakan nama perusahaan lengkap (PT/CV) untuk hasil terbaik</li>
          <li>Mode "Nasional" akan mencari di semua LPSE yang tersedia</li>
          <li>Data tahun 2026 adalah data terbaru yang tersedia</li>
          <li>Simpan pencarian untuk akses cepat di kemudian hari</li>
          <li>Jika pencarian timeout, sistem akan otomatis menggunakan data demo</li>
        </ul>
      </Alert>

      {/* Popular Vendors */}
      <Card className="mt-4">
        <Card.Body>
          <Card.Title>
            <i className="bi bi-star me-2"></i>
            Vendor Populer
          </Card.Title>
          <Row>
            {['Adhi Karya', 'Wijaya Karya', 'Waskita Karya', 'Pembangunan Perumahan', 'Nindya Karya', 'Total Bangun Persada'].map(vendor => (
              <Col key={vendor} sm={6} md={4} lg={2} className="mb-2">
                <Button 
                  variant="outline-primary" 
                  className="w-100"
                  onClick={() => {
                    handleParamChange('vendor', vendor);
                    setTimeout(handleSearch, 100);
                  }}
                >
                  {vendor}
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
              <Form.Label>Nama Vendor</Form.Label>
              <Form.Control type="text" value={searchParams.vendor} readOnly />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Parameter Pencarian</Form.Label>
              <div className="border rounded p-3 bg-light">
                <div className="mb-2">
                  <strong>Tahun:</strong> {searchParams.tahun}
                </div>
                <div className="mb-2">
                  <strong>Mode:</strong> {getModeLabel(searchParams.mode)}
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
    </Container>
  );
};

export default PemenangPage;