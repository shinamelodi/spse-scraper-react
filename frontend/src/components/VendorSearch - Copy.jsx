import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Form, Button, Row, Col, Card, Alert, Badge, Spinner } from 'react-bootstrap';
import ResultCard from './ResultCard';

// Konfigurasi API
const API_BASE_URL = 'http://localhost:5000';

const VendorSearch = () => {
  const [formData, setFormData] = useState({
    vendor_name: '',
    tahun: new Date().getFullYear().toString(),
    search_type: 'nasional'
  });
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);
  const [backendStatus, setBackendStatus] = useState('checking');

  const vendorExamples = [
    "Rafindo",
    "Adhi Karya",
    "Wijaya Karya",
    "Pembangunan Perumahan",
    "Waskita Karya",
    "Hutama Karya",
    "Nindya Karya",
    "Brantas Abipraya"
  ];

  const tahunList = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  // Cek status backend saat komponen dimuat
  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 5000 });
      if (response.data && response.data.status === 'ok') {
        setBackendStatus('online');
        console.log('Backend Python siap!');
      } else {
        setBackendStatus('offline');
      }
    } catch (err) {
      console.warn('Backend Python tidak ditemukan:', err.message);
      setBackendStatus('offline');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleExampleClick = (vendor) => {
    setFormData(prev => ({ ...prev, vendor_name: vendor }));
    handleSearch(vendor);
  };

  const handleSearch = async (vendor = null) => {
    const searchVendor = vendor || formData.vendor_name;
    
    if (!searchVendor.trim()) {
      setError('Masukkan nama vendor terlebih dahulu!');
      return;
    }

    setLoading(true);
    setError(null);
    setResults([]);
    setTotal(0);

    try {
      // Panggil API backend Python
      const response = await axios.get(`${API_BASE_URL}/api/search/vendor`, {
        params: {
          vendor: searchVendor,
          tahun: formData.tahun,
          mode: formData.search_type
        },
        timeout: 30000 // 30 detik timeout
      });

      console.log('API Response:', response.data);

      if (response.data.status === 'success' && response.data.data) {
        // Format data dari API
        const formattedResults = response.data.data.map((item, index) => ({
          no: index + 1,
          kode_tender: item.kode_tender || item['Kode Tender'] || `TENDER-${index + 1}`,
          nama_paket: item.nama_paket || item['Nama Paket'] || `Paket ${index + 1}`,
          nama_pemenang: searchVendor,
          nilai_kontrak: item.nilai_kontrak || item['Nilai Kontrak'] || 'Tidak tersedia',
          tanggal: item.tanggal || item['Tanggal'] || item.Tanggal || '-',
          tahun: item.tahun || formData.tahun,
          lpse_kode: item.lpse || item.LPSE || 'pu',
          lpse_nama: getLpseName(item.lpse || item.LPSE || 'pu'),
          satuan_kerja: item['Satuan Kerja/LPSE'] || item.satuan_kerja || 'Tidak diketahui',
          kategori: getKategoriFromPaket(item.nama_paket || item['Nama Paket'] || ''),
          confidence: 'very_high',
          url_detail: item.url_detail || '#',
          url_pemenang: item.url_pemenang || '#'
        }));

        setResults(formattedResults);
        setTotal(formattedResults.length);
        setBackendStatus('online');
        
      } else if (response.data.message) {
        setError(response.data.message);
      } else {
        setError('Tidak ada data ditemukan');
      }

    } catch (err) {
      console.error('API Error:', err);
      
      if (err.response) {
        // Server memberikan response error
        setError(`Error ${err.response.status}: ${err.response.data?.message || 'Server error'}`);
      } else if (err.request) {
        // Request dikirim tapi tidak ada response
        setBackendStatus('offline');
        setError('Backend tidak merespon. Menampilkan data demo...');
        
        // Fallback ke mock data
        const mockResults = generateMockResults(searchVendor, formData.tahun, formData.search_type);
        setResults(mockResults);
        setTotal(mockResults.length);
        
      } else {
        // Error lainnya
        setError(`Error: ${err.message}`);
        setBackendStatus('offline');
      }
      
    } finally {
      setLoading(false);
    }
  };

  // Helper function untuk mendapatkan nama LPSE
  const getLpseName = (kode) => {
    const lpseMap = {
      'pu': 'Kementerian PUPR',
      'kemenkeu': 'Kementerian Keuangan',
      'bkn': 'Badan Kepegawaian Negara',
      'pupr': 'Kementerian PUPR',
      'kemenhub': 'Kementerian Perhubungan',
      'dki': 'Pemprov DKI Jakarta',
      'jatim': 'Pemprov Jawa Timur',
      'jabar': 'Pemprov Jawa Barat',
      'banten': 'Pemprov Banten'
    };
    return lpseMap[kode?.toLowerCase()] || kode?.toUpperCase() || 'LPSE';
  };

  // Helper function untuk mendapatkan kategori dari nama paket
  const getKategoriFromPaket = (namaPaket) => {
    const lowerPaket = namaPaket.toLowerCase();
    if (lowerPaket.includes('jalan')) return 'Jalan';
    if (lowerPaket.includes('jembatan')) return 'Jembatan';
    if (lowerPaket.includes('gedung') || lowerPaket.includes('bangunan')) return 'Gedung';
    if (lowerPaket.includes('konsultan')) return 'Konsultan';
    if (lowerPaket.includes('peralatan') || lowerPaket.includes('alat')) return 'Peralatan';
    return 'Konstruksi';
  };

  // Mock data generator (fallback jika backend offline)
  const generateMockResults = (vendor, tahun, searchType) => {
    const lpseList = searchType === 'nasional' 
      ? ['BKN', 'PUPR', 'Kemenkeu', 'Kemenhub', 'DKI', 'Jatim', 'Jabar', 'Banten']
      : ['PUPR'];
    
    const categories = ['Konstruksi', 'Jalan', 'Jembatan', 'Gedung', 'Konsultan', 'Peralatan'];
    
    return Array.from({ length: 8 }, (_, i) => ({
      no: i + 1,
      kode_tender: `${lpseList[0]}-${tahun}-${1000 + i}`,
      nama_paket: `Pekerjaan ${categories[i % categories.length]} di Lokasi ${i + 1}`,
      nama_pemenang: vendor,
      nilai_kontrak: formatCurrency(Math.random() * 10000000000 + 1000000000),
      tanggal: `${Math.floor(Math.random() * 28) + 1}/${Math.floor(Math.random() * 12) + 1}/${tahun}`,
      tahun: tahun,
      lpse_kode: lpseList[i % lpseList.length].toLowerCase(),
      lpse_nama: `LPSE ${lpseList[i % lpseList.length]}`,
      satuan_kerja: `Satuan Kerja ${String.fromCharCode(65 + i)}`,
      kategori: categories[i % categories.length],
      confidence: 'medium',
      url_detail: `https://spse.inaproc.id/${lpseList[i % lpseList.length].toLowerCase()}/lelang/${lpseList[0]}-${tahun}-${1000 + i}`,
      url_pemenang: `https://spse.inaproc.id/${lpseList[i % lpseList.length].toLowerCase()}/evaluasi/${lpseList[0]}-${tahun}-${1000 + i}/pemenang`
    }));
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000000) {
      return `Rp ${(amount / 1000000000).toFixed(2)} Milyar`;
    } else if (amount >= 1000000) {
      return `Rp ${(amount / 1000000).toFixed(2)} Juta`;
    } else {
      return `Rp ${amount.toLocaleString('id-ID')}`;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch();
  };

  const exportToCSV = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/export/csv`, {
        params: {
          vendor: formData.vendor_name,
          tahun: formData.tahun,
          mode: formData.search_type
        },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `vendor-${formData.vendor_name}-${formData.tahun}-${formData.search_type}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
    } catch (err) {
      console.error('Export failed, using fallback:', err);
      
      // Fallback ke export manual
      const csvData = [
        ['No', 'LPSE', 'Kode Tender', 'Nama Paket', 'Vendor', 'Nilai Kontrak', 'Tanggal', 'Tahun', 'Satuan Kerja/LPSE']
      ];

      results.forEach((result, index) => {
        csvData.push([
          index + 1,
          result.lpse_kode?.toUpperCase() || 'PUPR',
          result.kode_tender,
          result.nama_paket,
          result.nama_pemenang || formData.vendor_name,
          result.nilai_kontrak || 'Tidak tersedia',
          result.tanggal || '-',
          result.tahun || formData.tahun,
          result.lpse_nama || result.lpse_kode?.toUpperCase() || 'Tidak diketahui'
        ]);
      });

      const csvContent = csvData.map(row => 
        row.map(cell => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
      ).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `vendor-${formData.vendor_name}-${formData.tahun}-${formData.search_type}.csv`;
      link.click();
    }
  };

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="header-gradient mb-4">
        <div className="container py-4">
          <Row className="align-items-center">
            <Col md={8}>
              <h1 className="display-6 fw-bold text-white">
                <i className="fas fa-trophy me-3"></i>Pencarian Pemenang Tender
              </h1>
              <p className="lead mb-0 text-white opacity-90">
                Cari vendor/penyedia jasa di <strong>SEMUA LPSE INDONESIA</strong>
                {backendStatus === 'online' ? (
                  <Badge bg="success" className="ms-2">
                    <i className="fas fa-plug me-1"></i>Backend Online
                  </Badge>
                ) : (
                  <Badge bg="warning" className="ms-2">
                    <i className="fas fa-exclamation-triangle me-1"></i>Demo Mode
                  </Badge>
                )}
              </p>
            </Col>
            <Col md={4} className="text-md-end">
              <div className="btn-group">
                <Button variant="light" size="lg" href="/">
                  <i className="fas fa-search me-1"></i>Cari Paket
                </Button>
                <Button variant="outline-light" size="lg" className="ms-2" href="/nasional">
                  <i className="fas fa-globe-asia me-1"></i>Nasional
                </Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Search Form */}
      <Card className="search-container shadow-lg">
        <Card.Body>
          <h3 className="mb-4 text-purple">
            <i className="fas fa-filter me-2"></i>Pencarian Vendor Lintas LPSE
          </h3>
          
          <Form onSubmit={handleSubmit}>
            <Row className="g-3 align-items-end">
              <Col md={5}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-building me-1"></i>Nama Vendor/Penyedia Jasa
                </Form.Label>
                <Form.Control
                  type="text"
                  size="lg"
                  name="vendor_name"
                  value={formData.vendor_name}
                  onChange={handleInputChange}
                  placeholder="Contoh: Rafindo, Adhi Karya, Wijaya Karya"
                  required
                  id="vendorInput"
                />
                <Form.Text className="text-muted">
                  Masukkan nama perusahaan (tanpa PT/Tbk) untuk hasil terbaik
                </Form.Text>
              </Col>
              
              <Col md={3}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-calendar-alt me-1"></i>Tahun
                </Form.Label>
                <Form.Select
                  size="lg"
                  name="tahun"
                  value={formData.tahun}
                  onChange={handleInputChange}
                >
                  {tahunList.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </Form.Select>
              </Col>
              
              <Col md={2}>
                <Form.Label className="fw-bold">
                  <i className="fas fa-search me-1"></i>Jenis
                </Form.Label>
                <Form.Select
                  size="lg"
                  name="search_type"
                  value={formData.search_type}
                  onChange={handleInputChange}
                >
                  <option value="nasional">Nasional</option>
                  <option value="pupr">PUPR Saja</option>
                </Form.Select>
              </Col>
              
              <Col md={2}>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-100"
                  style={{
                    background: 'linear-gradient(135deg, #6f42c1, #59359a)',
                    color: 'white',
                    border: 'none',
                    minHeight: '56px'
                  }}
                  disabled={loading}
                >
                  {loading ? (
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
                      <i className="fas fa-trophy me-2"></i>Cari
                    </>
                  )}
                </Button>
              </Col>
            </Row>
            
            {/* Backend Status Alert */}
            {backendStatus === 'offline' && (
              <Alert variant="warning" className="mt-3">
                <i className="fas fa-exclamation-triangle me-2"></i>
                <strong>Backend Python tidak ditemukan!</strong> Menampilkan data demo.
                Pastikan server Python berjalan di <code>http://localhost:5000</code>
              </Alert>
            )}
            
            {/* Search Type Info */}
            <Alert variant="info" className="mt-4">
              <div className="d-flex">
                <i className="fas fa-info-circle fa-2x me-3"></i>
                <div>
                  <strong>Pilihan Pencarian:</strong>
                  <ul className="mb-0 mt-2">
                    <li><strong>Nasional</strong> - Cari di semua LPSE Indonesia (BKN, PUPR, Kemenkeu, dll)</li>
                    <li><strong>PUPR Saja</strong> - Cari hanya di Kementerian PUPR</li>
                  </ul>
                </div>
              </div>
            </Alert>
            
            {/* Quick Vendor Examples */}
            <div className="mt-4 pt-3 border-top">
              <Form.Label className="fw-bold mb-3">
                <i className="fas fa-bolt me-1"></i>Contoh Vendor Populer
              </Form.Label>
              <div className="d-flex flex-wrap gap-2">
                {vendorExamples.map((vendor, index) => (
                  <Button
                    key={index}
                    variant="outline-primary"
                    className="vendor-example"
                    onClick={() => handleExampleClick(vendor)}
                    disabled={loading}
                  >
                    <i className="fas fa-hard-hat me-1"></i>{vendor}
                  </Button>
                ))}
              </div>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" className="mt-4">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      )}

      {/* Loading Spinner */}
      {loading && (
        <div className="text-center py-5 my-4">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <h4 className="mt-3 text-primary">
            {backendStatus === 'online' ? 'Mencari vendor di semua LPSE...' : 'Mempersiapkan data demo...'}
          </h4>
          <p className="text-muted">
            {backendStatus === 'online' 
              ? 'Menggunakan API SPSE Nasional, mungkin memerlukan beberapa detik'
              : 'Backend offline, menampilkan data contoh'}
          </p>
          <div className="progress mt-3" style={{ height: '10px' }}>
            <div
              className="progress-bar progress-bar-striped progress-bar-animated"
              style={{ width: '100%', backgroundColor: '#6f42c1' }}
            ></div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {!loading && results.length > 0 && (
        <div className="mt-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="text-dark">
              <i className="fas fa-list-check me-2"></i>Hasil Pencarian
              <Badge bg={formData.search_type === 'nasional' ? 'purple' : 'info'} className="ms-2">
                {formData.search_type === 'nasional' ? 'Nasional' : 'PUPR'}
              </Badge>
              {backendStatus === 'offline' && (
                <Badge bg="warning" className="ms-2">
                  <i className="fas fa-exclamation-triangle me-1"></i>Demo Data
                </Badge>
              )}
            </h3>
            
            <div className="d-flex align-items-center">
              <span className="vendor-badge">
                <i className="fas fa-building me-1"></i>{formData.vendor_name}
              </span>
              <Badge bg="success" className="fs-6 px-3 py-2 ms-3">
                <i className="fas fa-trophy me-1"></i>{total} Tender Ditemukan
              </Badge>
            </div>
          </div>

          {/* Results Stats */}
          <Alert variant="info" className="mb-4">
            <Row>
              <Col md={6}>
                <h6 className="text-dark">
                  <i className="fas fa-chart-bar me-2"></i>Statistik
                </h6>
                <p className="mb-1">
                  Ditemukan di <strong>
                    {[...new Set(results.map(r => r.lpse_kode))].length} LPSE
                  </strong> berbeda
                </p>
                <p className="mb-0">
                  Tahun: <strong>{formData.tahun}</strong> | 
                  Sumber: <strong>{backendStatus === 'online' ? 'API Real' : 'Data Demo'}</strong>
                </p>
              </Col>
              <Col md={6}>
                <h6 className="text-dark">
                  <i className="fas fa-database me-2"></i>Sumber Data
                </h6>
                <p className="mb-0">
                  {backendStatus === 'online' ? (
                    <>
                      <Badge bg="success">
                        <i className="fas fa-plug me-1"></i>API Backend Python
                      </Badge>
                      <Badge bg="purple" className="ms-2">Parameter: {formData.vendor_name}</Badge>
                    </>
                  ) : (
                    <>
                      <Badge bg="warning">
                        <i className="fas fa-exclamation-triangle me-1"></i>Data Demo
                      </Badge>
                      <Badge bg="secondary" className="ms-2">Backend: Offline</Badge>
                    </>
                  )}
                </p>
              </Col>
            </Row>
          </Alert>

          {/* Results List */}
          <div id="resultsContainer">
            {results.map((result, index) => (
              <ResultCard
                key={`${result.kode_tender}-${index}`}
                result={result}
                index={index}
                searchType={formData.search_type}
                vendorName={formData.vendor_name}
              />
            ))}
          </div>

          {/* Export Section */}
          <Alert variant="success" className="mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6><i className="fas fa-download me-2"></i>Export Data</h6>
                <p className="mb-0">Download hasil pencarian dalam format CSV</p>
                {backendStatus === 'offline' && (
                  <small className="text-warning">
                    <i className="fas fa-exclamation-triangle me-1"></i>
                    Export menggunakan data demo karena backend offline
                  </small>
                )}
              </div>
              <Button variant="success" onClick={exportToCSV}>
                <i className="fas fa-file-csv me-1"></i>Download CSV
              </Button>
            </div>
          </Alert>
        </div>
      )}

      {/* No Results */}
      {!loading && results.length === 0 && formData.vendor_name && (
        <div className="text-center py-5 my-5">
          <div className="mb-4">
            <i className="fas fa-search fa-4x text-muted"></i>
          </div>
          <h4 className="text-muted mb-3">Tidak ditemukan tender untuk vendor ini</h4>
          <p className="text-muted mb-4">
            Tidak ditemukan data tender untuk vendor <strong>"{formData.vendor_name}"</strong> 
            pada tahun {formData.tahun}.
          </p>
          
          <Alert variant="warning">
            <h5><i className="fas fa-lightbulb me-2"></i>Saran Pencarian:</h5>
            <ul className="mb-0 text-start">
              <li>Gunakan nama singkat vendor (tanpa "PT" atau "Tbk")</li>
              <li>Coba tahun yang berbeda</li>
              <li>Pastikan penulisan nama vendor benar</li>
              <li>Vendor mungkin belum memiliki tender di tahun {formData.tahun}</li>
              <li>Coba mode pencarian <strong>"PUPR Saja"</strong> untuk vendor tertentu</li>
            </ul>
          </Alert>
        </div>
      )}

      {/* Welcome State */}
      {!loading && results.length === 0 && !formData.vendor_name && (
        <div className="text-center py-5 my-5">
          <div className="mb-4">
            <i className="fas fa-trophy fa-4x text-purple opacity-50"></i>
          </div>
          <h4 className="text-muted mb-3">Cari Tender Berdasarkan Vendor</h4>
          <p className="text-muted mb-4">
            Masukkan nama vendor untuk melihat semua tender yang terkait dengan vendor tersebut.
          </p>
          
          <Row className="justify-content-center">
            <Col md={8}>
              <Alert variant={backendStatus === 'online' ? 'success' : 'warning'}>
                <h5 className="text-dark">
                  <i className="fas fa-rocket me-2"></i>
                  {backendStatus === 'online' ? 'Fitur Terbaru: Pencarian Nasional!' : 'Perhatian: Backend Offline'}
                </h5>
                {backendStatus === 'online' ? (
                  <>
                    <p className="mb-2">Sekarang bisa mencari vendor di <strong>SEMUA LPSE INDONESIA</strong>:</p>
                    <Row>
                      <Col md={6}>
                        <ul className="mb-0">
                          <li>🔍 <strong>BKN</strong> - Badan Kepegawaian Negara</li>
                          <li>🏢 <strong>PUPR</strong> - Kementerian PUPR</li>
                          <li>💰 <strong>Kemenkeu</strong> - Kementerian Keuangan</li>
                          <li>🚌 <strong>Kemenhub</strong> - Kementerian Perhubungan</li>
                        </ul>
                      </Col>
                      <Col md={6}>
                        <ul className="mb-0">
                          <li>🏙️ <strong>DKI Jakarta</strong> - Pemprov DKI</li>
                          <li>🗺️ <strong>Jawa Timur</strong> - Pemprov Jatim</li>
                          <li>🏔️ <strong>Jawa Barat</strong> - Pemprov Jabar</li>
                          <li>🌊 <strong>Banten</strong> - Pemprov Banten</li>
                        </ul>
                      </Col>
                    </Row>
                    <p className="mt-2 mb-0">
                      <i className="fas fa-check-circle text-success me-1"></i>
                      Backend Python aktif di <code>http://localhost:5000</code>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mb-2">
                      <i className="fas fa-exclamation-triangle text-warning me-1"></i>
                      <strong>Backend Python tidak ditemukan!</strong>
                    </p>
                    <p className="mb-2">
                      Untuk data real, pastikan server Python berjalan di port 5000.
                      Saat ini menampilkan data demo.
                    </p>
                    <p className="mb-0">
                      Jalankan perintah: <code>python app.py</code> di folder backend Python
                    </p>
                  </>
                )}
              </Alert>
            </Col>
          </Row>
        </div>
      )}
    </div>
  );
};

export default VendorSearch;