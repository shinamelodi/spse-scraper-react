// src/pages/PPKDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PPKDashboard = () => {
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
      id: 'preparation',
      title: 'Persiapan Pengadaan',
      icon: 'fas fa-clipboard-list',
      color: 'primary',
      description: 'Checklist persiapan sebelum tender, template dokumen, dan simulasi HPS',
      link: '/checklist/ppk/preparation',
      features: ['Checklist Persiapan', 'Template Dokumen', 'Simulasi HPS', 'Timeline Pengadaan']
    },
    {
      id: 'contract',
      title: 'Kontrol Kontrak',
      icon: 'fas fa-file-contract',
      color: 'success',
      description: 'Monitoring pelaksanaan kontrak, progres pekerjaan, dan pembayaran',
      link: '/checklist/ppk/contract',
      features: ['Checklist Pelaksanaan', 'Progress Monitor', 'Laporan Progres']
    },
    {
      id: 'scraper',
      title: 'SPSE Scraper',
      icon: 'fas fa-search',
      color: 'info',
      description: 'Pencarian paket, vendor, dan SBU dari 8 LPSE sekaligus',
      link: '/package',
      features: ['Cari Paket Tender', 'Cari Vendor/Rekanan', 'Cek SBU']
    }
  ];

  const recentActivities = [
    { id: 1, activity: 'Checklist Persiapan Pengadaan - Paket Pembangunan Gedung', status: 'progress', date: '2 jam lalu' },
    { id: 2, activity: 'Membuka dokumen template RKS', status: 'done', date: '5 jam lalu' },
    { id: 3, activity: 'Menghitung HPS untuk paket Jalan Tol', status: 'pending', date: '1 hari lalu' }
  ];

  const getStatusBadge = (status) => {
    switch(status) {
      case 'done': return <Badge bg="success">Selesai</Badge>;
      case 'progress': return <Badge bg="warning">Proses</Badge>;
      default: return <Badge bg="secondary">Belum</Badge>;
    }
  };

  return (
    <div className={`py-4 ${darkMode ? 'bg-dark text-light' : 'bg-light'}`}>
      <Container>
        {/* Header */}
        <div className="mb-4">
          <h2 className="fw-bold mb-2">
            <i className="fas fa-user-tie text-primary me-2"></i>
            Dashboard PPK
          </h2>
          <p className={darkMode ? 'text-secondary' : 'text-muted'}>
            {greeting}, {user?.name || 'User'}! Selamat datang di Procurement Insight.
            Kelola persiapan pengadaan dan kontrol kontrak di sini.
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
                    <h6 className="text-muted mb-1">Progress Rata-rata</h6>
                    <h2 className="mb-0">65%</h2>
                  </div>
                  <i className="fas fa-chart-line fa-2x text-success"></i>
                </div>
                <ProgressBar now={65} variant="success" className="mt-2" />
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className={`h-100 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-1">Kontrak Berjalan</h6>
                    <h2 className="mb-0">2</h2>
                  </div>
                  <i className="fas fa-file-signature fa-2x text-warning"></i>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Modules */}
        <h5 className="fw-bold mb-3">
          <i className="fas fa-cubes me-2"></i>
          Modul Layanan
        </h5>
        <Row className="g-4 mb-5">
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

        {/* Recent Activities */}
        <Row>
          <Col md={6}>
            <Card className={`${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Header className={darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}>
                <i className="fas fa-history me-2"></i>
                Aktivitas Terbaru
              </Card.Header>
              <Card.Body>
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                    <div>
                      <div className="fw-semibold small">{activity.activity}</div>
                      <div className="small text-muted">{activity.date}</div>
                    </div>
                    {getStatusBadge(activity.status)}
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className={`${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
              <Card.Header className={darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}>
                <i className="fas fa-lightbulb me-2"></i>
                Tips & Panduan
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <i className="fas fa-book text-primary me-2"></i>
                  <strong>Perpres No. 16 Tahun 2018</strong>
                  <p className="small text-muted mt-1">Pedoman pengadaan barang/jasa pemerintah</p>
                </div>
                <div className="mb-3">
                  <i className="fas fa-file-pdf text-danger me-2"></i>
                  <strong>Template Dokumen Pengadaan</strong>
                  <p className="small text-muted mt-1">Download template RKS, KAK, dan HPS</p>
                </div>
                <div>
                  <i className="fas fa-chalkboard-user text-success me-2"></i>
                  <strong>Pelatihan SPSE</strong>
                  <p className="small text-muted mt-1">Panduan penggunaan aplikasi SPSE</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default PPKDashboard;