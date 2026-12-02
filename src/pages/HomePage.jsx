// pages/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaSearch, FaChartLine, FaDatabase, FaBuilding, 
  FaFileAlt, FaCertificate, FaArrowRight, FaShieldAlt,
  FaTachometerAlt, FaUsers, FaGlobe, FaClock
} from 'react-icons/fa';
import './HomePage.css';

const HomePage = () => {
  const [stats, setStats] = useState({
    totalPackages: 0,
    totalVendors: 0,
    totalLPSE: 0,
    lastUpdate: null
  });

  useEffect(() => {
    // Fetch stats dari backend
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/analytics/stats');
        const data = await response.json();
        if (data.success) {
          setStats(data.stats);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  const features = [
    {
      icon: <FaBuilding />,
      title: 'Pencarian Rekanan',
      description: 'Cari pemenang tender berdasarkan nama, bidang usaha, atau lokasi. Akses data lengkap profil rekanan.',
      link: '/vendor',
      color: 'primary'
    },
    {
      icon: <FaFileAlt />,
      title: 'Pencarian Paket',
      description: 'Temukan paket tender terbaru dari berbagai LPSE di seluruh Indonesia. Filter berdasarkan tahun, nilai, dan lokasi.',
      link: '/package',
      color: 'success'
    },
    {
      icon: <FaCertificate />,
      title: 'Cari SBU/LPJK',
      description: 'Cek sertifikasi badan usaha dari LPJK. Validasi kualifikasi rekanan dengan mudah.',
      link: '/sbu',
      color: 'warning'
    },
    {
      icon: <FaDatabase />,
      title: 'Database LPSE',
      description: 'Akses informasi lengkap 150+ LPSE di Indonesia. Lihat statistik dan performa masing-masing LPSE.',
      link: '/lpse',
      color: 'info'
    },
    {
      icon: <FaChartLine />,
      title: 'Analytics Dashboard',
      description: 'Visualisasi data tender, analisis tren, dan insight bisnis yang mendalam.',
      link: '/dashboard',
      color: 'danger'
    },
    {
      icon: <FaShieldAlt />,
      title: 'Real-time Monitoring',
      description: 'Pantau tender terbaru secara real-time dengan sistem notifikasi cerdas.',
      link: '/dashboard',
      color: 'secondary'
    }
  ];

  const statsCards = [
    {
      icon: <FaFileAlt />,
      value: stats.totalPackages || '250+',
      label: 'Paket Tender',
      trend: '+12%'
    },
    {
      icon: <FaBuilding />,
      value: stats.totalVendors || '150+',
      label: 'Rekanan Aktif',
      trend: '+8%'
    },
    {
      icon: <FaGlobe />,
      value: stats.totalLPSE || '8',
      label: 'LPSE Terhubung',
      trend: '+5%'
    },
    {
      icon: <FaClock />,
      value: '24/7',
      label: 'Monitoring',
      trend: 'Real-time'
    }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="mb-5 mb-lg-0">
              <div className="hero-content">
                <Badge bg="primary" className="mb-3 px-3 py-2">
                  <FaShieldAlt className="me-1" /> Platform Pengadaan Barang dan Jasa
                </Badge>
                <h1 className="hero-title">
                  Pencarian Paket & 
                  <span className="gradient-text"> Pemenang Tender</span>
                  Indonesia
                </h1>
                <p className="hero-subtitle">
                  Akses data tender dari seluruh LPSE di Indonesia dengan mudah. 
                  Temukan peluang bisnis dan analisis kompetitor secara real-time.
                </p>
                <div className="hero-actions">
                  <Button as={Link} to="/vendor" size="lg" className="me-3 mb-2">
                    <FaSearch className="me-2" /> Mulai Cari Rekanan
                  </Button>
                  <Button as={Link} to="/package" variant="outline-primary" size="lg" className="mb-2">
                    <FaFileAlt className="me-2" /> Cari Paket Tender
                  </Button>
                </div>
                <div className="hero-features">
                  <div className="feature">
                    <FaUsers className="text-primary" />
                    <span>150K+ Rekanan</span>
                  </div>
                  <div className="feature">
                    <FaDatabase className="text-primary" />
                    <span>150+ LPSE</span>
                  </div>
                  <div className="feature">
                    <FaTachometerAlt className="text-primary" />
                    <span>Update Real-time</span>
                  </div>
                </div>
              </div>
            </Col>
            <Col lg={6}>
              <div className="hero-illustration">
                <div className="illustration-card animate-float">
                  <div className="card-header">
                    <FaSearch className="me-2" /> Pencarian Terbaru
                  </div>
                  <div className="card-body">
                    <div className="result-item">
                      <div className="result-icon">
                        <FaBuilding />
                      </div>
                      <div className="result-content">
                        <h6>PT. Pembangunan Jaya</h6>
                        <p>Pemenang tender - Rp 2.5 M</p>
                      </div>
                    </div>
                    <div className="result-item">
                      <div className="result-icon">
                        <FaFileAlt />
                      </div>
                      <div className="result-content">
                        <h6>Pengadaan Jaringan Internet</h6>
                        <p>Kemkominfo - 2024</p>
                      </div>
                    </div>
                    <div className="result-item">
                      <div className="result-icon">
                        <FaCertificate />
                      </div>
                      <div className="result-content">
                        <h6>SBU Bidang Elektrikal</h6>
                        <p>LPJK - Grade 7</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <Container>
          <Row>
            {statsCards.map((stat, index) => (
              <Col md={6} lg={3} key={index} className="mb-4">
                <Card className="stat-card text-center h-100">
                  <Card.Body>
                    <div className="stat-icon">
                      {stat.icon}
                    </div>
                    <h2 className="stat-value">{stat.value}</h2>
                    <p className="stat-label">{stat.label}</p>
                    <Badge bg="success" className="trend-badge">
                      {stat.trend}
                    </Badge>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <Container>
          <div className="section-header text-center mb-5">
            <Badge bg="primary" className="mb-3">Fitur Unggulan</Badge>
            <h2 className="section-title">
              Solusi Lengkap <span className="gradient-text">Pengadaan</span> Indonesia
            </h2>
            <p className="section-subtitle">
              Platform terintegrasi untuk kebutuhan analisis dan pencarian data tender
            </p>
          </div>
          <Row>
            {features.map((feature, index) => (
              <Col lg={4} md={6} key={index} className="mb-4">
                <Card className="feature-card h-100">
                  <Card.Body>
                    <div className={`feature-icon bg-${feature.color}`}>
                      {feature.icon}
                    </div>
                    <Card.Title>{feature.title}</Card.Title>
                    <Card.Text>{feature.description}</Card.Text>
                    <Button 
                      as={Link} 
                      to={feature.link} 
                      variant="outline-primary" 
                      className="feature-btn"
                    >
                      Jelajahi <FaArrowRight className="ms-2" />
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <Container>
          <Card className="cta-card">
            <Card.Body className="text-center py-5">
              <h2 className="mb-3">Siap Mengoptimalkan Pencarian Tender Anda?</h2>
              <p className="mb-4">
                Dapatkan akses penuh ke semua fitur premium dan analisis mendalam
              </p>
              <div className="cta-actions">
                <Button as={Link} to="/auth" size="lg" variant="light" className="me-3">
                  <FaUsers className="me-2" /> Daftar Sekarang
                </Button>
                <Button as={Link} to="/vendor" size="lg" variant="outline-light">
                  <FaSearch className="me-2" /> Coba Gratis
                </Button>
              </div>
              <p className="text-light mt-4 small">
                <FaShieldAlt className="me-1" /> Gratis selamanya untuk pengguna terdaftar
              </p>
            </Card.Body>
          </Card>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;