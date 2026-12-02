
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Container, Navbar, Nav, Alert, Button, Badge } from 'react-bootstrap';
import axios from 'axios';
import './App.css';

// Pages
import HomePage from './pages/HomePage';
import PemenangPage from './pages/PemenangPage';
import NasionalPage from './pages/NasionalPage';
import LpsePage from './pages/LpsePage';
import VendorSearch from './components/VendorSearch';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navigation */}
        <Navbar bg="primary" variant="dark" expand="lg" className="shadow-sm">
          <Container>
            <Navbar.Brand as={Link} to="/">
              <i className="bi bi-search me-2"></i>SPSE Scraper 8.6
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="navbar-nav" />
            <Navbar.Collapse id="navbar-nav">
              <Nav className="ms-auto">
                <Nav.Link as={Link} to="/">Beranda</Nav.Link>
                <Nav.Link as={Link} to="/pemenang">Pemenang</Nav.Link>
                <Nav.Link as={Link} to="/nasional">Nasional</Nav.Link>
                <Nav.Link as={Link} to="/lpse">LPSE</Nav.Link>
                <Nav.Link as={Link} to="/health">Status</Nav.Link>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pemenang" element={<PemenangPage />} />
          <Route path="/nasional" element={<NasionalPage />} />
          <Route path="/lpse" element={<LpsePage />} />
          <Route path="/health" element={<HealthCheck />} />
        </Routes>

        {/* Footer */}
        <footer className="footer mt-5 py-4 bg-light">
          <Container>
            <div className="row">
              <div className="col-md-6">
                <h5 className="fw-bold mb-3">
                  <i className="bi bi-search me-2"></i>SPSE Scraper React 8.6
                </h5>
                <p className="text-muted">
                  Aplikasi pencarian paket dan pemenang tender SPSE Indonesia.
                  Versi React dengan API dari backend Python - 8 LPSE.
                </p>
              </div>
              <div className="col-md-6 text-md-end">
                <a href="http://localhost:5000" className="text-decoration-none text-muted me-3" target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-server me-1"></i>Backend Python
                </a>
                <Link to="/health" className="text-decoration-none text-muted">
                  <i className="bi bi-heart-pulse me-1"></i>Status
                </Link>
              </div>
            </div>
          </Container>
        </footer>
      </div>
    </Router>
  );
}

// HealthCheck Component - DIPERBARUI
function HealthCheck() {
  const [status, setStatus] = useState('checking');
  const [backendData, setBackendData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await axios.get('http://localhost:5000/health', { 
        timeout: 5000,
        withCredentials: false 
      });
      
      if (response.data && response.data.status === 'healthy') {
        setStatus('online');
        setBackendData(response.data);
      } else {
        setStatus('error');
        setErrorMessage('Backend tidak merespon dengan format yang benar');
      }
    } catch (err) {
      setStatus('offline');
      setErrorMessage(err.message || 'Backend tidak ditemukan');
      console.error('Backend tidak ditemukan:', err);
    }
  };

  const testApiEndpoint = async (endpoint, params = {}) => {
    try {
      const url = `http://localhost:5000${endpoint}`;
      const response = await axios.get(url, { 
        params,
        timeout: 10000,
        withCredentials: false 
      });
      return {
        success: true,
        data: response.data
      };
    } catch (err) {
      return {
        success: false,
        error: err.message
      };
    }
  };

  return (
    <Container className="py-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold text-primary">
          <i className="bi bi-heart-pulse me-2"></i>Status Koneksi Backend
        </h2>
        <p className="text-muted">Memeriksa koneksi ke server Python v8.6</p>
      </div>

      {status === 'checking' && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="mt-3 text-primary">Memeriksa Status Backend...</h4>
          <p className="text-muted">Menghubungi http://localhost:5000/health</p>
        </div>
      )}
      
      {status === 'online' && backendData && (
        <Alert variant="success" className="shadow-sm">
          <Alert.Heading>
            <i className="bi bi-check-circle me-2"></i>Backend Online v{backendData.version}!
          </Alert.Heading>
          <p>
            <strong>LPSE Database:</strong> {backendData.lpse_count} LPSE aktif
            <Badge bg="success" className="ms-2">8 LPSE</Badge>
          </p>
          <p>
            <strong>Kategori:</strong>
            {Object.entries(backendData.lpse_kategori || {}).map(([key, value]) => (
              <Badge key={key} bg="info" className="ms-2">
                {key}: {value}
              </Badge>
            ))}
          </p>
          
          <hr />
          <h5 className="mt-3">API Endpoints yang Tersedia:</h5>
          <div className="row mt-3">
            <div className="col-md-6">
              <div className="card mb-3">
                <div className="card-body">
                  <h6><i className="bi bi-trophy text-primary"></i> Vendor Search</h6>
                  <p className="small text-muted">Cari vendor pemenang tender</p>
                  <Button 
                    size="sm" 
                    variant="outline-primary"
                    onClick={async () => {
                      const result = await testApiEndpoint('/api/search/vendor', {
                        vendor: 'Adhi Karya',
                        tahun: '2025',
                        mode: 'kementerian'
                      });
                      if (result.success) {
                        alert(`✅ API Berhasil!\nDitemukan ${result.data.total} hasil untuk Adhi Karya\nMode: ${result.data.mode}`);
                      } else {
                        alert(`❌ API Error: ${result.error}`);
                      }
                    }}
                  >
                    Test Adhi Karya
                  </Button>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card mb-3">
                <div className="card-body">
                  <h6><i className="bi bi-globe text-success"></i> Paket Search</h6>
                  <p className="small text-muted">Cari paket di 8 LPSE</p>
                  <Button 
                    size="sm" 
                    variant="outline-success"
                    onClick={async () => {
                      const result = await testApiEndpoint('/api/search/paket', {
                        keyword: 'jalan',
                        tahun: '2025'
                      });
                      if (result.success) {
                        alert(`✅ API Berhasil!\nDitemukan ${result.data.total} hasil dari ${result.data.lpse_searched} LPSE`);
                      } else {
                        alert(`❌ API Error: ${result.error}`);
                      }
                    }}
                  >
                    Test Jalan
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <div className="card mb-3">
                <div className="card-body">
                  <h6><i className="bi bi-folder text-warning"></i> LPSE Filters</h6>
                  <p className="small text-muted">Dapatkan filter kategori & provinsi</p>
                  <Button 
                    size="sm" 
                    variant="outline-warning"
                    onClick={async () => {
                      const result = await testApiEndpoint('/api/lpse/filters');
                      if (result.success) {
                        alert(`✅ Filters Loaded!\n${result.data.kategori.length} kategori\n${result.data.provinsi.length} provinsi`);
                      } else {
                        alert(`❌ API Error: ${result.error}`);
                      }
                    }}
                  >
                    Test Filters
                  </Button>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card mb-3">
                <div className="card-body">
                  <h6><i className="bi bi-file-earmark-spreadsheet text-info"></i> Export CSV</h6>
                  <p className="small text-muted">Export data ke CSV</p>
                  <Button 
                    size="sm" 
                    variant="outline-info"
                    onClick={async () => {
                      const result = await testApiEndpoint('/api/export/csv', {
                        type: 'vendor',
                        vendor: 'Adhi Karya',
                        tahun: '2025'
                      });
                      if (result.success) {
                        alert(`✅ Export Ready! File akan didownload`);
                      } else {
                        alert(`❌ API Error: ${result.error}`);
                      }
                    }}
                  >
                    Test Export
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4">
            <Button as={Link} to="/" variant="success" className="me-2">
              <i className="bi bi-arrow-left me-1"></i>Kembali ke Aplikasi
            </Button>
            <Button onClick={checkBackendStatus} variant="outline-secondary">
              <i className="bi bi-arrow-clockwise me-1"></i>Refresh Status
            </Button>
          </div>
        </Alert>
      )}
      
      {status === 'offline' && (
        <Alert variant="danger" className="shadow-sm">
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>Backend Offline!
          </Alert.Heading>
          <p>Backend Python tidak ditemukan di <code>http://localhost:5000</code></p>
          <p className="mb-3">
            <strong>Error:</strong> {errorMessage}
          </p>
          <p className="mb-3">Pastikan server Python berjalan:</p>
          <pre className="bg-dark text-light p-3 rounded text-start">
            cd "F:\New folder\spse web nasional"<br/>
            python app.py
          </pre>
          <div className="mt-3">
            <Button onClick={checkBackendStatus} variant="primary" className="me-2">
              <i className="bi bi-arrow-clockwise me-1"></i>Cek Ulang
            </Button>
            <Button as={Link} to="/" variant="outline-primary">
              <i className="bi bi-arrow-left me-1"></i>Lanjut dengan Mock Data
            </Button>
          </div>
        </Alert>
      )}
      
      {status === 'error' && (
        <Alert variant="warning" className="shadow-sm">
          <Alert.Heading>
            <i className="bi bi-exclamation-circle me-2"></i>Backend Error!
          </Alert.Heading>
          <p>Backend merespon tapi dengan format yang tidak dikenali</p>
          <p className="mb-3">
            <strong>Error:</strong> {errorMessage}
          </p>
          <div className="mt-3">
            <Button onClick={checkBackendStatus} variant="primary" className="me-2">
              <i className="bi bi-arrow-clockwise me-1"></i>Cek Ulang
            </Button>
            <a href="http://localhost:5000" target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary">
              <i className="bi bi-server me-1"></i>Buka Backend
            </a>
          </div>
        </Alert>
      )}
    </Container>
  );
}

export default App;
