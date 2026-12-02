// src/pages/PokjaDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PokjaDashboard = () => {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [greeting, setGreeting] = useState('');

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
      id: 'document_preparation',     // 🆕 MODUL BARU
      title: 'Penyusunan Dokumen Pemilihan',
      icon: 'fas fa-file-alt',
      color: 'warning',
      description: 'Checklist penyusunan dokumen pemilihan, kriteria, dan administrasi',
      link: '/checklist/pokja/document_preparation',
      features: ['Dokumen Pemilihan', 'Kriteria Evaluasi', 'Jadwal & Undangan', 'Verifikasi']
    },

    {
      id: 'evaluation',
      title: 'Evaluasi Penawaran',
      icon: 'fas fa-chart-line',
      color: 'primary',
      description: 'Checklist evaluasi dokumen penawaran, matriks evaluasi, dan kalkulator skor',
      link: '/checklist/pokja/evaluation',
      features: ['Checklist Evaluasi', 'Matriks Evaluasi', 'Kalkulator Skor', 'Template BA']
    },
    {
      id: 'scraper',
      title: 'SPSE Scraper',
      icon: 'fas fa-search',
      color: 'info',
      description: 'Cek kemampuan vendor, riwayat pengalaman, dan SBU',
      link: '/vendor',
      features: ['Cek Vendor', 'Riwayat Pengalaman', 'Cek SBU']
    }
  ];

  const activePackages = [
    { id: 1, name: 'Pembangunan Gedung Kantor', vendors: 5, deadline: '15 April 2026', status: 'evaluasi_teknis' },
    { id: 2, name: 'Pengadaan Jalan Tol', vendors: 3, deadline: '20 April 2026', status: 'evaluasi_harga' },
    { id: 3, name: 'Rehabilitasi Jembatan', vendors: 4, deadline: '25 April 2026', status: 'pembukaan' }
  ];

  const getStatusLabel = (status) => {
    switch(status) {
      case 'pembukaan': return <Badge bg="warning">Pembukaan Penawaran</Badge>;
      case 'evaluasi_teknis': return <Badge bg="info">Evaluasi Teknis</Badge>;
      case 'evaluasi_harga': return <Badge bg="primary">Evaluasi Harga</Badge>;
      default: return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <div className={`py-4 ${darkMode ? 'bg-dark text-light' : 'bg-light'}`}>
      <Container>
        {/* Header */}
        <div className="mb-4">
          <h2 className="fw-bold mb-2">
            <i className="fas fa-users text-success me-2"></i>
            Dashboard Pokja Pemilihan
          </h2>
          <p className={darkMode ? 'text-secondary' : 'text-muted'}>
            {greeting}, {user?.name || 'User'}! Kelola evaluasi penawaran dan penetapan pemenang di sini.
          </p>
        </div>

        {/* Stats Cards */}
        <Row className="g-4 mb-4">
          <Col md={4}>
            <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1">Paket Aktif</h6>
                    <h2 className="mb-0">3</h2>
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
                    <h6 className="text-muted mb-1">Total Penawaran</h6>
                    <h2 className="mb-0">12</h2>
                  </div>
                  <i className="fas fa-file-alt fa-2x text-success"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1">Pemenang Ditetapkan</h6>
                    <h2 className="mb-0">1</h2>
                  </div>
                  <i className="fas fa-trophy fa-2x text-warning"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Active Packages */}
        <h5 className="fw-bold mb-3">
          <i className="fas fa-box-open me-2"></i>
          Paket dalam Evaluasi
        </h5>
        <Row className="g-4 mb-5">
          {activePackages.map((pkg) => (
            <Col key={pkg.id} md={4}>
              <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Card.Title className="mb-0 fs-6">{pkg.name}</Card.Title>
                    {getStatusLabel(pkg.status)}
                  </div>
                  <div className="mt-3">
                    <div className="small mb-1">
                      <i className="fas fa-building me-2"></i>
                      Peserta: {pkg.vendors} vendor
                    </div>
                    <div className="small mb-3">
                      <i className="fas fa-calendar me-2"></i>
                      Deadline: {pkg.deadline}
                    </div>
                    <Button variant="primary" size="sm" className="w-100">
                      <i className="fas fa-edit me-1"></i>
                      Lanjutkan Evaluasi
                    </Button>
                  </div>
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
        <Row className="g-4 mb-5">
          {modules.map((module) => (
            <Col key={module.id} lg={6} md={6}>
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

export default PokjaDashboard;