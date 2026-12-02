import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Footer = ({ backendInfo }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    // Check dark mode
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDarkMode);
    
    // Listen for dark mode changes
    const handleStorageChange = () => {
      const newDarkMode = localStorage.getItem('darkMode') === 'true';
      setDarkMode(newDarkMode);
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also check on interval for immediate changes
    const interval = setInterval(() => {
      const isDark = localStorage.getItem('darkMode') === 'true';
      if (isDark !== darkMode) {
        setDarkMode(isDark);
      }
    }, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [darkMode]);

  const getLPSEBadgeColor = (lpse) => {
    const colors = {
      'pu': 'primary',
      'kemenkeu': 'success',
      'kemenperin': 'info',
      'pertanian': 'warning',
      'jabarprov': 'danger',
      'nasional': 'dark',
      'jatengprov': 'secondary',
      'jatimprov': 'primary'
    };
    return colors[lpse] || 'secondary';
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const openGithub = () => {
    window.open('https://github.com', '_blank');
  };

  const openDocs = () => {
    window.open('https://docs.spse-scraper.com', '_blank');
  };

  return (
    <footer className={`py-4 ${darkMode ? 'bg-dark text-light' : 'bg-light text-dark'} border-top`}>
      <Container>
        <Row className="g-4">
          {/* Company Info */}
          <Col lg={4} md={6}>
            <div className="mb-3">
              <h5 className="fw-bold mb-3">
                <i className="fas fa-search me-2"></i>
                Procurement Insight v9.0
              </h5>
              <p className="mb-3">
                Sistem pencarian paket & rekanan tender SPSE Indonesia.
                Support tahun 2023-2026 dengan sistem autentikasi terbaru.
              </p>
              <div className="d-flex gap-2">
                <Button 
                  variant={darkMode ? "outline-light" : "outline-primary"} 
                  size="sm"
                  onClick={openGithub}
                >
                  <i className="fab fa-github me-1"></i> GitHub
                </Button>
                <Button 
                  variant={darkMode ? "outline-light" : "outline-secondary"} 
                  size="sm"
                  onClick={openDocs}
                >
                  <i className="fas fa-book me-1"></i> Docs
                </Button>
              </div>
            </div>
          </Col>

          {/* Quick Links */}
          <Col lg={2} md={6}>
            <h6 className="fw-bold mb-3">Menu Cepat</h6>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link to="/" className={`text-decoration-none ${darkMode ? 'text-light' : 'text-dark'}`}>
                  <i className="fas fa-home me-2"></i> Beranda
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/vendor" className={`text-decoration-none ${darkMode ? 'text-light' : 'text-dark'}`}>
                  <i className="fas fa-building me-2"></i> Cari Vendor
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/package" className={`text-decoration-none ${darkMode ? 'text-light' : 'text-dark'}`}>
                  <i className="fas fa-box me-2"></i> Cari Paket
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/lpse" className={`text-decoration-none ${darkMode ? 'text-light' : 'text-dark'}`}>
                  <i className="fas fa-server me-2"></i> Daftar LPSE
                </Link>
              </li>
              <li className="mb-2">
                <Link to="/dashboard" className={`text-decoration-none ${darkMode ? 'text-light' : 'text-dark'}`}>
                  <i className="fas fa-chart-line me-2"></i> Dashboard
                </Link>
              </li>
            </ul>
          </Col>

          {/* System Info */}
          <Col lg={3} md={6}>
            <h6 className="fw-bold mb-3">Status Sistem</h6>
            <div className="mb-3">
              {backendInfo ? (
                <>
                  <Badge bg="success" className="mb-2">
                    <i className="fas fa-plug me-1"></i> Backend Terhubung
                  </Badge>
                  <div className="small">
                    <div className="mb-1">
                      <i className="fas fa-code-branch me-2"></i>
                      Versi: {backendInfo.version}
                    </div>
                    <div className="mb-1">
                      <i className="fas fa-database me-2"></i>
                      LPSE: 8 aktif
                    </div>
                    <div>
                      <i className="fas fa-calendar me-2"></i>
                      Tahun: {backendInfo.supported_years?.join(', ')}
                    </div>
                  </div>
                </>
              ) : (
                <Badge bg="warning">
                  <i className="fas fa-sync-alt me-1"></i> Memeriksa koneksi...
                </Badge>
              )}
            </div>
          </Col>

          {/* LPSE Badges */}
          <Col lg={3} md={6}>
            <h6 className="fw-bold mb-3">LPSE Aktif</h6>
            <div className="d-flex flex-wrap gap-2">
              {backendInfo?.working_lpse?.map((lpse, index) => (
                <Badge 
                  key={index} 
                  bg={getLPSEBadgeColor(lpse)}
                  className="mb-1"
                >
                  {lpse}
                </Badge>
              )) || (
                <>
                  <Badge bg="primary">PU</Badge>
                  <Badge bg="success">Kemenkeu</Badge>
                  <Badge bg="info">Kemenperin</Badge>
                  <Badge bg="warning">Pertanian</Badge>
                  <Badge bg="danger">Jabar</Badge>
                  <Badge bg="dark">Nasional</Badge>
                </>
              )}
            </div>
          </Col>
        </Row>

        <hr className={darkMode ? "border-secondary" : ""} />

        {/* Bottom Bar */}
        <Row className="align-items-center">
          <Col md={6} className="mb-3 mb-md-0">
            <div className="d-flex align-items-center">
              <span className={`me-3 ${darkMode ? 'text-light' : 'text-muted'}`}>
                <i className="fas fa-code me-1"></i> Dibuat dengan
              </span>
              <div className="d-flex gap-2">
                <Badge bg={darkMode ? "light" : "dark"} text={darkMode ? "dark" : "light"}>
                  <i className="fab fa-react me-1"></i> React
                </Badge>
                <Badge bg={darkMode ? "light" : "dark"} text={darkMode ? "dark" : "light"}>
                  <i className="fab fa-python me-1"></i> Python
                </Badge>
                <Badge bg={darkMode ? "light" : "dark"} text={darkMode ? "dark" : "light"}>
                  <i className="fas fa-database me-1"></i> SQLite
                </Badge>
              </div>
            </div>
          </Col>
          
          <Col md={6} className="text-md-end">
            <div className="d-flex justify-content-md-end align-items-center gap-3">
              <Button 
                variant={darkMode ? "outline-light" : "outline-primary"} 
                size="sm"
                onClick={scrollToTop}
                title="Kembali ke atas"
              >
                <i className="fas fa-arrow-up"></i>
              </Button>
              
              <div className={`small ${darkMode ? 'text-light' : 'text-muted'}`}>
                © {currentYear} Procurement Insight • v9.0 • 
                <span className="ms-2">
                  {darkMode ? (
                    <i className="fas fa-moon text-warning ms-1"></i>
                  ) : (
                    <i className="fas fa-sun text-warning ms-1"></i>
                  )}
                </span>
              </div>
            </div>
          </Col>
        </Row>

        {/* Performance Info (Development Only) */}
        {process.env.NODE_ENV === 'development' && backendInfo && (
          <Row className="mt-3">
            <Col>
              <div className={`text-center small ${darkMode ? 'text-secondary' : 'text-muted'}`}>
                <i className="fas fa-server me-1"></i>
                Backend: {backendInfo.timestamp} • 
                <span className="ms-2">
                  <i className="fas fa-bolt me-1"></i>
                  -• 
                </span>
                <span className="ms-2">
                  <i className="fas fa-calendar-alt me-1"></i>
                  Support: {backendInfo.supported_years?.join('-')}
                </span>
              </div>
            </Col>
          </Row>
        )}
      </Container>
    </footer>
  );
};

export default Footer;