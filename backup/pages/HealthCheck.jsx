
import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, 
  Badge, Alert, Spinner, ProgressBar, ListGroup
} from 'react-bootstrap';
import { useApi } from '../contexts/ApiContext';
import { useAuth } from '../auth/AuthContext';
import { trackPageView } from '../utils/analytics';

const HealthCheck = () => {
  const { backendStatus, checkBackendConnection, getLpseList, getSupportedYears, searchHistory } = useApi();
  const { isAuthenticated, user } = useAuth();
  
  const [healthData, setHealthData] = useState(null);
  const [lpseList, setLpseList] = useState([]);
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testingConnection, setTestingConnection] = useState(false);
  const [systemMetrics, setSystemMetrics] = useState({
    responseTime: 0,
    successRate: 100,
    lastCheck: null
  });

  useEffect(() => {
    trackPageView('Health Check Page');
    fetchHealthData();
  }, []);

  const fetchHealthData = async () => {
    setLoading(true);
    
    try {
      // Check backend connection
      const startTime = Date.now();
      const connectionResult = await checkBackendConnection();
      const endTime = Date.now();
      
      // Calculate response time
      const responseTime = endTime - startTime;
      
      // Get LPSE list
      const lpseData = await getLpseList();
      setLpseList(lpseData?.lpse_list || []);
      
      // Get supported years
      const yearsData = await getSupportedYears();
      setYears(yearsData?.years || []);
      
      // Try to get health data directly
      try {
        const response = await fetch('http://localhost:5000/health');
        if (response.ok) {
          const data = await response.json();
          setHealthData(data);
        }
      } catch (error) {
        console.log('Direct health fetch failed, using connection result');
      }
      
      // Update system metrics
      setSystemMetrics(prev => ({
        ...prev,
        responseTime,
        lastCheck: new Date().toLocaleString('id-ID')
      }));
      
    } catch (error) {
      console.error('Error fetching health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async () => {
    setTestingConnection(true);
    try {
      await fetchHealthData();
    } finally {
      setTestingConnection(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
      case 'healthy': return 'success';
      case 'checking': return 'warning';
      default: return 'danger';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
      case 'healthy': return 'bi-check-circle';
      case 'checking': return 'bi-hourglass';
      default: return 'bi-x-circle';
    }
  };

  const getResponseTimeColor = (time) => {
    if (time < 500) return 'success';
    if (time < 1500) return 'warning';
    return 'danger';
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" size="lg" />
        <p className="mt-3 fs-5">Memeriksa status sistem...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="header-gradient mb-4 p-4 rounded text-white" style={{
        background: 'linear-gradient(135deg, #9c27b0 0%, #673ab7 100%)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        <Row className="align-items-center">
          <Col md={8}>
            <h1 className="display-6 fw-bold mb-2">
              <i className="bi bi-heart-pulse me-3"></i>Status Sistem SPSE Scraper
            </h1>
            <p className="lead mb-0 opacity-90">
              Pantau kesehatan dan koneksi sistem pencarian tender Indonesia
            </p>
          </Col>
          <Col md={4} className="text-md-end">
            <Badge bg={getStatusColor(backendStatus)} className="fs-6">
              <i className={`bi ${getStatusIcon(backendStatus)} me-1`}></i>
              {backendStatus === 'connected' ? 'Terhubung' : 
               backendStatus === 'checking' ? 'Memeriksa...' : 'Tidak Terhubung'}
            </Badge>
          </Col>
        </Row>
      </div>

      {/* Connection Status */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="mb-1">
                    <i className="bi bi-server me-2"></i>
                    Backend Connection
                  </h5>
                  <p className="text-muted mb-0">
                    http://localhost:5000
                  </p>
                </div>
                <div>
                  <Badge bg={getStatusColor(backendStatus)} className="fs-6">
                    {backendStatus}
                  </Badge>
                </div>
              </div>
              
              {/* Metrics */}
              <Row className="mt-3">
                <Col md={4}>
                  <div className="text-center">
                    <h6>Response Time</h6>
                    <Badge bg={getResponseTimeColor(systemMetrics.responseTime)} className="fs-5">
                      {systemMetrics.responseTime}ms
                    </Badge>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="text-center">
                    <h6>Success Rate</h6>
                    <Badge bg="success" className="fs-5">
                      {systemMetrics.successRate}%
                    </Badge>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="text-center">
                    <h6>Last Check</h6>
                    <div className="text-muted small">
                      {systemMetrics.lastCheck || 'Belum diperiksa'}
                    </div>
                  </div>
                </Col>
              </Row>
              
              {backendStatus !== 'connected' && (
                <Alert variant="warning" className="mt-3">
                  <Alert.Heading>
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Backend Tidak Terhubung
                  </Alert.Heading>
                  <p>
                    Backend Python tidak dapat diakses. Pastikan:
                  </p>
                  <ul>
                    <li>Server Python berjalan di port 5000</li>
                    <li>Tidak ada firewall yang memblokir koneksi</li>
                    <li>Backend dapat diakses di <a href="http://localhost:5000" target="_blank" rel="noopener noreferrer">http://localhost:5000</a></li>
                  </ul>
                </Alert>
              )}
              
              <div className="mt-3 d-flex gap-2">
                <Button 
                  variant={backendStatus === 'connected' ? 'outline-success' : 'outline-danger'}
                  onClick={testConnection}
                  disabled={testingConnection}
                >
                  {testingConnection ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-repeat me-2"></i>
                      Test Connection
                    </>
                  )}
                </Button>
                
                <Button 
                  variant="outline-info"
                  href="http://localhost:5000/health"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="bi bi-box-arrow-up-right me-2"></i>
                  Open Backend
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* System Information */}
      <Row className="g-4 mb-4">
        <Col md={4}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <Card.Title>
                <i className="bi bi-info-circle me-2"></i>
                System Info
              </Card.Title>
              <ListGroup variant="flush">
                <ListGroup.Item className="d-flex justify-content-between">
                  <span><strong>Frontend</strong></span>
                  <Badge bg="primary">React 18 + Bootstrap 5</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between">
                  <span><strong>Backend</strong></span>
                  <Badge bg="success">Python Flask</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between">
                  <span><strong>Database</strong></span>
                  <Badge bg="info">SQLite</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between">
                  <span><strong>Authentication</strong></span>
                  <Badge bg="warning">JWT Token</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between">
                  <span><strong>PWA Support</strong></span>
                  <Badge bg="success">Enabled</Badge>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <Card.Title>
                <i className="bi bi-calendar me-2"></i>
                Supported Years
              </Card.Title>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {years.map(year => (
                  <Badge 
                    key={year} 
                    bg={year === '2026' ? 'primary' : 'secondary'}
                    className="fs-6 p-2"
                  >
                    {year} {year === '2026' && '🎉'}
                  </Badge>
                ))}
              </div>
              <p className="text-muted mb-0">
                Sistem mendukung pencarian data tender dari tahun {years[0] || '2023'} hingga {years[years.length - 1] || '2026'}
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <Card.Title>
                <i className="bi bi-person me-2"></i>
                User Info
              </Card.Title>
              {isAuthenticated ? (
                <>
                  <div className="text-center mb-3">
                    <i className="bi bi-person-circle fa-3x text-primary"></i>
                    <h5 className="mt-2">{user?.name || 'User'}</h5>
                    <p className="text-muted small">{user?.email}</p>
                  </div>
                  <div className="d-grid">
                    <Button variant="outline-primary" href="/profile">
                      <i className="bi bi-person me-2"></i>Lihat Profil
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-3">
                  <i className="bi bi-person-x fa-3x text-muted mb-3"></i>
                  <p>Belum login</p>
                  <div className="d-grid gap-2">
                    <Button variant="primary" href="/login">
                      <i className="bi bi-box-arrow-in-right me-2"></i>Login
                    </Button>
                    <Button variant="outline-secondary" href="/register">
                      <i className="bi bi-person-plus me-2"></i>Daftar
                    </Button>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* LPSE Information */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Card.Title className="mb-0">
                  <i className="bi bi-building me-2"></i>
                  Supported LPSE ({lpseList.length})
                </Card.Title>
                <Badge bg="info">
                  {lpseList.filter(l => l.status === 'aktif').length} Aktif
                </Badge>
              </div>
              <div className="table-responsive">
                <Table hover>
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Nama LPSE</th>
                      <th>Kategori</th>
                      <th>Provinsi</th>
                      <th>Tahun Support</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lpseList.slice(0, 6).map(lpse => (
                      <tr key={lpse.kode}>
                        <td>
                          <Badge bg="info">{lpse.kode}</Badge>
                        </td>
                        <td className="fw-bold">{lpse.nama}</td>
                        <td>
                          <Badge bg="secondary">{lpse.kategori}</Badge>
                        </td>
                        <td>{lpse.provinsi}</td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {(lpse.years_supported || ['2023', '2024', '2025', '2026']).map(year => (
                              <Badge 
                                key={year} 
                                bg={year === '2026' ? 'warning' : 'light'} 
                                text={year === '2026' ? 'dark' : 'muted'}
                                className="small"
                              >
                                {year}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td>
                          <Badge bg={lpse.status === 'aktif' ? 'success' : 'danger'}>
                            <i className={`bi ${lpse.status === 'aktif' ? 'bi-check-circle' : 'bi-x-circle'} me-1`}></i>
                            {lpse.status === 'aktif' ? 'Aktif' : 'Tidak Aktif'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              {lpseList.length > 6 && (
                <div className="text-center mt-3">
                  <Button variant="outline-primary" href="/lpse" size="sm">
                    Lihat Semua {lpseList.length} LPSE
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Health Data */}
      {healthData && (
        <Row className="mb-4">
          <Col>
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title>
                  <i className="bi bi-clipboard-data me-2"></i>
                  Health Data from Backend
                </Card.Title>
                <pre className="bg-light p-3 rounded" style={{ maxHeight: '300px', overflow: 'auto' }}>
                  {JSON.stringify(healthData, null, 2)}
                </pre>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Troubleshooting */}
      <Alert variant="info">
        <Alert.Heading>
          <i className="bi bi-wrench me-2"></i>
          Troubleshooting Backend Connection
        </Alert.Heading>
        <Row>
          <Col md={6}>
            <h6>Jika backend tidak terhubung:</h6>
            <ol>
              <li>
                <strong>Pastikan Python berjalan:</strong> Buka terminal baru dan jalankan:
                <pre className="bg-dark text-white p-2 mt-2 rounded">python app.py</pre>
              </li>
              <li>
                <strong>Check port 5000:</strong> Pastikan tidak ada aplikasi lain yang menggunakan port 5000
              </li>
              <li>
                <strong>Test langsung:</strong> Buka <a href="http://localhost:5000/health" target="_blank" rel="noopener noreferrer">http://localhost:5000/health</a> di browser
              </li>
              <li>
                <strong>Restart aplikasi:</strong> Restart kedua aplikasi (backend dan frontend)
              </li>
            </ol>
          </Col>
          <Col md={6}>
            <h6>Quick Actions:</h6>
            <div className="d-grid gap-2">
              <Button 
                variant="outline-dark" 
                href="http://localhost:5000" 
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bi bi-server me-2"></i>Open Backend (Port 5000)
              </Button>
              <Button 
                variant="outline-dark" 
                onClick={() => window.location.reload()}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>Reload Frontend
              </Button>
              <Button 
                variant="outline-dark" 
                href="/pemenang"
              >
                <i className="bi bi-building me-2"></i>Test Search Page
              </Button>
            </div>
          </Col>
        </Row>
        <hr />
        <p className="mb-0">
          Meskipun backend tidak terhubung, aplikasi tetap dapat berjalan dengan data demo.
        </p>
      </Alert>

      {/* Version Info */}
      <Card className="shadow-sm">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={8}>
              <h6 className="mb-1">SPSE Scraper v9.0 - 2026 Support + Auth System</h6>
              <p className="text-muted small mb-0">
                React PWA Application dengan Python Flask Backend • Support 8 LPSE Indonesia • Data 2023-2026
              </p>
            </Col>
            <Col md={4} className="text-md-end">
              <div className="d-flex gap-2 justify-content-md-end">
                <Badge bg="primary">React 18</Badge>
                <Badge bg="success">Python Flask</Badge>
                <Badge bg="info">2026 Ready</Badge>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default HealthCheck;
