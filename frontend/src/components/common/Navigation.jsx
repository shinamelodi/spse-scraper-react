// components/common/Navigation.jsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Container, Navbar, Nav, Dropdown, Button, Badge } from 'react-bootstrap';
import { FaSearch, FaChartBar, FaUser, FaMoon, FaSun, FaHome, FaDatabase, FaBuilding, FaList, FaStar, FaSignInAlt } from 'react-icons/fa';
import './Navigation.css';

const Navigation = ({ backendStatus, darkMode, onToggleDarkMode }) => {
  const navigate = useNavigate();

  return (
    <Navbar bg={darkMode ? "dark" : "light"} variant={darkMode ? "dark" : "light"} expand="lg" fixed="top" className="navbar-glass">
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="d-flex align-items-center">
          <div className="navbar-logo me-2">
            <FaSearch className="text-primary" />
          </div>
          <span className="fw-bold">
            <span className="text-primary">Procurement</span>
            <span className="text-secondary">-Insight</span>
            <sup className="badge bg-primary ms-1">v9.0</sup>
          </span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="mx-auto">
            <Nav.Link as={NavLink} to="/" className="nav-link-custom">
              <FaHome className="me-1" /> Beranda
            </Nav.Link>
            
            <Dropdown className="mx-2">
              <Dropdown.Toggle variant="link" className="nav-link-custom">
                <FaSearch className="me-1" /> Pencarian
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item as={NavLink} to="/vendor">
                  <FaBuilding className="me-2 text-primary" /> Cari Pemenang
                </Dropdown.Item>
                <Dropdown.Item as={NavLink} to="/package">
                  <FaList className="me-2 text-success" /> Cari Paket
                </Dropdown.Item>
                <Dropdown.Item as={NavLink} to="/sbu">
                  <FaDatabase className="me-2 text-warning" /> Cari SBU
                </Dropdown.Item>
                <Dropdown.Item as={NavLink} to="/sbu-batch">
                  <FaDatabase className="me-2 text-info" /> Batch SBU
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>

            <Nav.Link as={NavLink} to="/lpse" className="nav-link-custom">
              <FaDatabase className="me-1" /> Database LPSE
            </Nav.Link>

            <Nav.Link as={NavLink} to="/dashboard" className="nav-link-custom">
              <FaChartBar className="me-1" /> Dashboard
            </Nav.Link>

            <Nav.Link as={NavLink} to="/favorites" className="nav-link-custom">
              <FaStar className="me-1" /> Favorit
            </Nav.Link>
          </Nav>

          <div className="d-flex align-items-center">
            {/* Backend Status */}
            <Badge bg={backendStatus === 'connected' ? 'success' : 'danger'} className="me-3">
              <div className="status-dot"></div>
              {backendStatus === 'connected' ? 'Backend Online' : 'Backend Offline'}
            </Badge>

            {/* Dark Mode Toggle */}
            <Button 
              variant="outline-secondary" 
              className="me-3 btn-icon"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? <FaSun /> : <FaMoon />}
            </Button>

            {/* Auth Section */}
            <Dropdown align="end">
              <Dropdown.Toggle variant="outline-primary" className="d-flex align-items-center">
                <FaUser className="me-2" />
                <span>Akun</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item as={NavLink} to="/profile">
                  <FaUser className="me-2" /> Profil
                </Dropdown.Item>
                <Dropdown.Item as={NavLink} to="/auth">
                  <FaSignInAlt className="me-2" /> Login
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item href="https://github.com/bp2jkjabar/spse-scraper-react" target="_blank">
                  <i className="fab fa-github me-2"></i> GitHub
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;