// src/pages/VendorDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const VendorDashboard = () => {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true' || document.body.classList.contains('dark-mode');
    setDarkMode(isDark);
    
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Selamat Pagi');
    else if (hour < 18) setGreeting('Selamat Siang');
    else setGreeting('Selamat Malam');
    
    const observer = new MutationObserver(() => {
      setDarkMode(document.body.classList.contains('dark-mode'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    
    return () => observer.disconnect();
  }, []);

  const modules = [
    {
      id: 'bid',
      title: 'Penyiapan Dokumen Penawaran',
      icon: 'fas fa-file-alt',
      color: 'primary',
      description: 'Checklist dokumen penawaran, template, dan kalkulator harga',
      link: '/checklist/vendor/bid',
      features: ['Checklist Penawaran', 'Template Dokumen', 'Kalkulator Harga', 'Validasi Mandiri']
    },
    {
      id: 'scraper',
      title: 'Cari Paket Tender',
      icon: 'fas fa-search',
      color: 'success',
      description: 'Cari paket sesuai kualifikasi dari 8 LPSE sekaligus',
      link: '/package',
      features: ['Filter Paket', 'Analisis Pesaing', 'Cek SBU']
    },
    {
      id: 'sbu',
      title: 'Cek SBU',
      icon: 'fas fa-certificate',
      color: 'info',
      description: 'Cek Sertifikat Badan Usaha (SBU) perusahaan',
      link: '/sbu',
      features: ['Cek SBU Perusahaan', 'Kualifikasi', 'Sub Bidang']
    }
  ];

  const recommendedPackages = [
    { id: 1, name: 'Pembangunan Gedung Serbaguna', lpse: 'Kementerian PU', nilai: 'Rp 25.000.000.000', deadline: '20 April 2026', sbu: 'BG006' },
    { id: 2, name: 'Pengadaan Jalan Lingkungan', lpse: 'Provinsi Jabar', nilai: 'Rp 8.500.000.000', deadline: '25 April 2026', sbu: 'JN001' },
    { id: 3, name: 'Rehabilitasi Jembatan', lpse: 'Kementerian PU', nilai: 'Rp 15.000.000.000', deadline: '30 April 2026', sbu: 'JN002' }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      window.location.href = `/package?keyword=${encodeURIComponent(searchKeyword)}`;
    }
  };

  return (
    <div className={`py-4 ${darkMode ? 'bg-dark text-light' : 'bg-light'}`}>
      <Container>
        {/* Header */}
        <div className="mb-4">
          <h2 className="fw-bold mb-2">
            <i className="fas fa-building text-info me-2"></i>
            Dashboard Vendor
          </h2>
          <p className={darkMode ? 'text-secondary' : 'text-muted'}>
            {greeting}, {user?.name || 'User'}! {user?.company_name && `(${user.company_name})`}
            <br />Cari paket tender dan siapkan dokumen penawaran Anda di sini.
          </p>
        </div>

        {/* Quick Search */}
        <Card className={`mb-4 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
          <Card.Body>
            <Form onSubmit={handleSearch} className="d-flex gap-2">
              <Form.Control
                type="text"
                placeholder="Cari paket tender... (contoh: pembangunan jalan, gedung, jembatan)"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="flex-grow-1"
              />
              <Button type="submit" variant="primary">
                <i className="fas fa-search me-2"></i>Cari
              </Button>
            </Form>
          </Card.Body>
        </Card>

        {/* Stats Cards */}
        <Row className="g-4 mb-4">
          <Col md={4}>
            <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1">Paket Sesuai SBU</h6>
                    <h2 className="mb-0">8</h2>
                  </div>
                  <i className="fas fa-box fa-2x text-primary"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1">Penawaran Aktif</h6>
                    <h2 className="mb-0">2</h2>
                  </div>
                  <i className="fas fa-file-signature fa-2x text-success"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1">Pemenang Sebelumnya</h6>
                    <h2 className="mb-0">5</h2>
                  </div>
                  <i className="fas fa-trophy fa-2x text-warning"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Recommended Packages */}
        <h5 className="fw-bold mb-3">
          <i className="fas fa-star text-warning me-2"></i>
          Paket Rekomendasi (Sesuai SBU)
        </h5>
        <Row className="g-4 mb-5">
          {recommendedPackages.map((pkg) => (
            <Col key={pkg.id} md={4}>
              <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
                <Card.Body>
                  <Card.Title className="fs-6 mb-2">{pkg.name}</Card.Title>
                  <div className="mb-2">
                    <Badge bg="secondary">{pkg.lpse}</Badge>
                    <Badge bg="info" className="ms-2">SBU: {pkg.sbu}</Badge>
                  </div>
                  <div className="small mb-1">
                    <i className="fas fa-money-bill-wave me-2"></i>
                    Nilai: {pkg.nilai}
                  </div>
                  <div className="small mb-3">
                    <i className="fas fa-calendar me-2"></i>
                    Deadline: {pkg.deadline}
                  </div>
                  <Button variant="primary" size="sm" className="w-100" as={Link} to={`/package?keyword=${encodeURIComponent(pkg.name)}`}>
                    <i className="fas fa-eye me-1"></i>
                    Lihat Detail
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Modules */}
        <h5 className="fw-bold mb-3">
          <i className="fas fa-cubes me-2"></i>
          Modul Layanan
        </h5>
        <Row className="g-4">
          {modules.map((module) => (
            <Col key={module.id} lg={4} md={6}>
              <Card className={`h-100 shadow-sm hover-shadow transition-all ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
                <Card.Body>
                  <div className={`mb-3 p-3 rounded-circle d-inline-block bg-${module.color} bg-opacity-10`}>
                    <i className={`${module.icon} fa-2x text-${module.color}`}></i>
                  </div>
                  <Card.Title className="mb-2">{module.title}</Card.Title>
                  <Card.Text className={darkMode ? 'text-secondary' : 'text-muted'}>
                    {module.description}
                  </Card.Text>
                  <div className="mb-3">
                    {module.features.map((feature, idx) => (
                      <Badge key={idx} bg={darkMode ? 'secondary' : 'light'} className={`me-1 mb-1 ${!darkMode ? 'text-dark' : ''}`}>
                        <i className="fas fa-check-circle me-1"></i>
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  <Button 
                    as={Link} 
                    to={module.link} 
                    variant={module.color}
                    className="w-100"
                  >
                    <i className="fas fa-arrow-right me-2"></i>
                    Buka Modul
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </div>
  );
};

export default VendorDashboard;