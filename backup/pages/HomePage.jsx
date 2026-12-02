// pages/HomePage.jsx
import React from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { 
  FaSearch, FaChartBar, FaDatabase, FaDownload, 
  FaShieldAlt, FaRocket, FaUsers, FaFileExport,
  FaArrowRight, FaStar, FaCogs, FaBell
} from 'react-icons/fa';
import './HomePage.css';

const HomePage = () => {
  const features = [
    {
      icon: <FaSearch />,
      title: "Pencarian Vendor",
      description: "Cari pemenang tender berdasarkan nama perusahaan",
      color: "primary",
      link: "/vendor"
    },
    {
      icon: <FaDatabase />,
      title: "Pencarian Paket",
      description: "Temukan paket tender di seluruh Indonesia",
      color: "success",
      link: "/package"
    },
    {
      icon: <FaChartBar />,
      title: "Analytics Dashboard",
      description: "Statistik dan insights lengkap",
      color: "info",
      link: "/dashboard"
    },
    {
      icon: <FaFileExport />,
      title: "Export Data",
      description: "Export ke CSV/Excel dengan satu klik",
      color: "warning",
      link: "/vendor"
    },
    {
      icon: <FaShieldAlt />,
      title: "Data Terpercaya",
      description: "Data langsung dari sumber resmi",
      color: "danger",
      link: "/lpse"
    },
    {
      icon: <FaUsers />,
      title: "Multi-User",
      description: "Dukung login dan saved searches",
      color: "secondary",
      link: "/auth"
    }
  ];

  const stats = [
    { label: "LPSE Terdaftar", value: "8", icon: <FaDatabase /> },
    { label: "Tahun Support", value: "2023-2026", icon: <FaCogs /> },
    { label: "API Endpoints", value: "15+", icon: <FaRocket /> },
    { label: "Pengguna Aktif", value: "500+", icon: <FaUsers /> }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6}>
              <div className="hero-content">
                <Badge bg="primary" className="mb-3">v9.0 • PWA Ready</Badge>
                <h1 className="hero-title">
                  Pencarian <span className="text-primary">Paket Tender</span> & 
                  <span className="text-success"> Pemenang</span> SPSE Indonesia
                </h1>
                <p className="hero-subtitle">
                  Akses data tender dari 8 LPSE Indonesia secara real-time. 
                  Pencarian vendor, analisis data, dan export mudah dengan satu platform.
                </p>
                
                <div className="hero-actions mt-4">
                  <Button as={Link} to="/vendor" size="lg" className="me-3 btn-primary">
                    <FaSearch className="me-2" /> Cari Vendor
                  </Button>
                  <Button as={Link} to="/package" variant="outline-primary" size="lg">
                    <FaDatabase className="me-2" /> Cari Paket
                  </Button>
                </div>

                <div className="hero-features mt-4">
                  <div className="feature">
                    <FaShieldAlt className="text-success" />
                    <span>Data Resmi SPSE</span>
                  </div>
                  <div className="feature">
                    <FaDownload className="text-info" />
                    <span>Export ke CSV</span>
                  </div>
                  <div className="feature">
                    <FaBell className="text-warning" />
                    <span>Real-time Updates</span>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col lg={6}>
              <div className="hero-illustration">
                <div className="illustration-card">
                  <div className="card-header">
                    <FaSearch className="me-2" />
                    <span>Live Search Results</span>
                  </div>
                  <div className="card-body">
                    <div className="result-item">
                      <div className="result-icon">
                        <FaBuilding />
                      </div>
                      <div className="result-content">
                        <h6>PT Adhi Karya Tbk</h6>
                        <p>Rp 2.5 T • Jalan Tol Trans Jawa</p>
                      </div>
                      <Badge bg="success">2026</Badge>
                    </div>
                    <div className="result-item">
                      <div className="result-icon">
                        <FaBuilding />
                      </div>
                      <div className="result-content">
                        <h6>PT Waskita Karya</h6>
                        <p>Rp 1.8 T • Gedung Perkantoran</p>
                      </div>
                      <Badge bg="primary">2025</Badge>
                    </div>
                    <div className="result-item">
                      <div className="result-icon">
                        <FaBuilding />
                      </div>
                      <div className="result-content">
                        <h6>PT Wijaya Karya</h6>
                        <p>Rp 3.2 T • Pembangunan Jembatan</p>
                      </div>
                      <Badge bg="warning">2024</Badge>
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
            {stats.map((stat, index) => (
              <Col lg={3} md={6} key={index}>
                <div className="stat-card">
                  <div className="stat-icon">
                    {stat.icon}
                  </div>
                  <h3 className="stat-value">{stat.value}</h3>
                  <p className="stat-label">{stat.label}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <Container>
          <div className="text-center mb-5">
            <h2>Fitur Unggulan</h2>
            <p className="text-muted">Semua yang Anda butuhkan dalam satu platform</p>
          </div>
          
          <Row className="g-4">
            {features.map((feature, index) => (
              <Col lg={4} md={6} key={index}>
                <Card className="feature-card h-100">
                  <Card.Body className="text-center p-4">
                    <div className={`feature-icon bg-${feature.color}`}>
                      {feature.icon}
                    </div>
                    <Card.Title className="mt-3">{feature.title}</Card.Title>
                    <Card.Text className="text-muted">
                      {feature.description}
                    </Card.Text>
                    <Button 
                      as={Link} 
                      to={feature.link} 
                      variant="outline-primary"
                      className="mt-3"
                    >
                      Explore <FaArrowRight className="ms-2" />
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
            <Card.Body className="p-5 text-center">
              <h2 className="mb-3">Siap Mulai Mencari?</h2>
              <p className="text-muted mb-4">
                Bergabung dengan ratusan profesional yang sudah menggunakan SPSE Scraper
              </p>
              <div className="cta-actions">
                <Button as={Link} to="/vendor" size="lg" className="me-3 btn-primary">
                  <FaSearch className="me-2" /> Mulai Pencarian
                </Button>
                <Button as={Link} to="/dashboard" variant="outline-light" size="lg">
                  <FaChartBar className="me-2" /> Lihat Dashboard
                </Button>
              </div>
              <p className="mt-4 text-light opacity-75 small">
                <FaStar className="me-1" /> Gratis • No Credit Card Required
              </p>
            </Card.Body>
          </Card>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;