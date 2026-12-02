// components/common/Footer.jsx
import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { 
  FaGithub, FaTwitter, FaLinkedin, FaHeart, 
  FaCode, FaShieldAlt, FaRocket, FaQuestionCircle 
} from 'react-icons/fa';
import './Footer.css';

const Footer = ({ backendInfo, darkMode }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`footer ${darkMode ? 'dark-mode' : ''}`}>
      <Container>
        <Row className="g-4">
          <Col lg={4} md={6}>
            <div className="footer-brand mb-4">
              <h3 className="fw-bold mb-3">
                <span className="text-primary">SPSE</span>
                <span className="text-light">Scraper</span>
              </h3>
              <p className="text-light opacity-75">
                Aplikasi pencarian paket dan pemenang tender SPSE Indonesia.
                Mendukung 8 LPSE dengan data real-time tahun 2023-2026.
              </p>
              <div className="social-links mt-3">
                <a href="https://github.com/shinamelodi/spse-scraper-react" target="_blank" rel="noreferrer" className="social-link">
                  <FaGithub />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                  <FaTwitter />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
                  <FaLinkedin />
                </a>
              </div>
            </div>
          </Col>

          <Col lg={2} md={6}>
            <h5 className="text-light mb-3">Fitur</h5>
            <ul className="footer-links list-unstyled">
              <li><a href="/vendor">Pencarian Pemenang</a></li>
              <li><a href="/package">Pencarian Paket</a></li>
              <li><a href="/sbu">Pencarian SBU</a></li>
              <li><a href="/lpse">Database LPSE</a></li>
              <li><a href="/dashboard">Analytics</a></li>
            </ul>
          </Col>

          <Col lg={3} md={6}>
            <h5 className="text-light mb-3">Teknologi</h5>
            <div className="tech-stack">
              <span className="tech-badge">React 18</span>
              <span className="tech-badge">Python Flask</span>
              <span className="tech-badge">Bootstrap 5</span>
              <span className="tech-badge">PWA</span>
              <span className="tech-badge">REST API</span>
              <span className="tech-badge">SQLite</span>
            </div>
            
            {backendInfo && (
              <div className="backend-info mt-4 p-3 rounded">
                <small className="d-flex align-items-center">
                  <FaRocket className="me-2 text-success" />
                  <span>Backend v{backendInfo.version}</span>
                </small>
              </div>
            )}
          </Col>

          <Col lg={3} md={6}>
            <h5 className="text-light mb-3">Kontak & Dukungan</h5>
            <div className="contact-info">
              <p className="mb-2">
                <FaQuestionCircle className="me-2" />
                <a href="mailto:support@spse-scraper.com">support@spse-scraper.com</a>
              </p>
              <p className="mb-3">
                <FaShieldAlt className="me-2" />
                <span>Secure & Reliable</span>
              </p>
            </div>
            
            <div className="app-features">
              <div className="feature-item">
                <FaCode className="text-primary me-2" />
                <span>Open Source</span>
              </div>
              <div className="feature-item">
                <FaRocket className="text-success me-2" />
                <span>Fast Performance</span>
              </div>
            </div>
          </Col>
        </Row>

        <Row className="mt-5 pt-4 border-top border-light border-opacity-25">
          <Col md={6}>
            <p className="mb-0 text-light opacity-75">
              <FaHeart className="text-danger me-1" />
              Website Pengadaan Barang dan Jasa 
            </p>
          </Col>
          <Col md={6} className="text-md-end">
            <p className="mb-0 text-light opacity-75">
              © {currentYear} Procurement Insight v9.0 - All rights reserved
            </p>
            <p className="mb-0 text-light opacity-75 small">
              <a href="/privacy" className="text-light opacity-75 me-3">Kebijakan Privasi</a>
              <a href="/terms" className="text-light opacity-75">Syarat Layanan</a>
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;