// src/components/common/Navigation.jsx
import React, { useState } from 'react';
import { Navbar, Nav, Container, Button, Dropdown, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navigation = ({ backendStatus, darkMode, onToggleDarkMode }) => {
  const { user, role, logout, isAuthenticated, isPPK, isPokja, isVendor } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
    setExpanded(false);
  };

  const handleNavClick = () => {
    setExpanded(false);
  };

  // Menu berdasarkan role
  const getMenuItems = () => {
    const commonMenus = [
      { path: '/', label: 'Beranda', icon: 'fas fa-home', exact: true }
    ];

    const scraperMenus = [
      { path: '/vendor', label: 'Cari Vendor', icon: 'fas fa-building' },
      { path: '/package', label: 'Cari Paket', icon: 'fas fa-box' },
      { path: '/sbu', label: 'Cari SBU', icon: 'fas fa-certificate' },
      { path: '/lpse', label: 'Daftar LPSE', icon: 'fas fa-server' }
    ];

    if (isPPK) {
      return [
        ...commonMenus,
        { path: '/dashboard/ppk', label: 'Dashboard PPK', icon: 'fas fa-tachometer-alt' },
        { path: '/checklist/ppk/preparation', label: 'Persiapan Pengadaan', icon: 'fas fa-clipboard-list' },
        { path: '/checklist/ppk/contract', label: 'Kontrol Kontrak', icon: 'fas fa-file-contract' },
        ...scraperMenus
      ];
    }

    if (isPokja) {
      return [
        ...commonMenus,
        { path: '/dashboard/pokja', label: 'Dashboard Pokja', icon: 'fas fa-tachometer-alt' },
        { path: '/checklist/pokja/document_preparation', label: 'Penyusunan Dokumen', icon: 'fas fa-file-alt' },  // 🆕
        { path: '/checklist/pokja/evaluation', label: 'Evaluasi Penawaran', icon: 'fas fa-chart-line' },
        ...scraperMenus
      ];
    }

    if (isVendor) {
      return [
        ...commonMenus,
        { path: '/dashboard/vendor', label: 'Dashboard Vendor', icon: 'fas fa-tachometer-alt' },
        { path: '/checklist/vendor/bid', label: 'Penyiapan Dokumen', icon: 'fas fa-file-alt' },
        ...scraperMenus
      ];
    }

    // Default untuk belum login
    return [
      ...commonMenus,
      ...scraperMenus,
      { path: '/dashboard', label: 'Dashboard', icon: 'fas fa-chart-line' }
    ];
  };

  const menuItems = getMenuItems();

  const isActive = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  // Role display name
  const getRoleDisplay = () => {
    switch(role) {
      case 'ppk': return { name: 'PPK', color: 'primary', icon: 'fas fa-user-tie' };
      case 'pokja': return { name: 'Pokja', color: 'success', icon: 'fas fa-users' };
      case 'vendor': return { name: 'Vendor', color: 'info', icon: 'fas fa-building' };
      default: return { name: 'Guest', color: 'secondary', icon: 'fas fa-user' };
    }
  };

  const roleDisplay = getRoleDisplay();

  return (
    <Navbar 
      expand="lg" 
      expanded={expanded}
      onToggle={setExpanded}
      className={`shadow-sm sticky-top ${darkMode ? 'navbar-dark bg-dark' : 'navbar-light bg-white'}`}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" onClick={handleNavClick}>
          <i className="fas fa-search me-2 text-primary"></i>
          <span className="fw-bold">Procurement Insight</span>
          <small className="ms-2 text-muted">v9.0</small>
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {menuItems.map((item) => (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                onClick={handleNavClick}
                className={isActive(item.path, item.exact) ? 'active' : ''}
              >
                <i className={`${item.icon} me-1`}></i>
                {item.label}
              </Nav.Link>
            ))}
          </Nav>

          {/* Backend Status */}
          {backendStatus && (
            <Badge 
              bg={backendStatus === 'connected' ? 'success' : 'danger'} 
              className="ms-lg-3 me-2 px-2 py-1"
            >
              <i className={`fas ${backendStatus === 'connected' ? 'fa-plug' : 'fa-exclamation-triangle'} me-1`}></i>
              {backendStatus === 'connected' ? 'Backend Aktif' : 'Backend Offline'}
            </Badge>
          )}

          {/* Dark Mode Toggle */}
          <Button
            variant={darkMode ? 'light' : 'dark'}
            size="sm"
            onClick={onToggleDarkMode}
            className="ms-2 rounded-circle"
            style={{ width: '36px', height: '36px' }}
          >
            <i className={`fas fa-${darkMode ? 'sun' : 'moon'}`}></i>
          </Button>

          {/* User Menu */}
          {isAuthenticated ? (
            <Dropdown align="end" className="ms-2">
              <Dropdown.Toggle variant={darkMode ? 'outline-light' : 'outline-primary'} size="sm" className="rounded-pill">
                <i className={`${roleDisplay.icon} me-1`}></i>
                <span className="fw-semibold">{user?.name?.split(' ')[0] || 'User'}</span>
                <Badge bg={roleDisplay.color} className="ms-2">
                  {roleDisplay.name}
                </Badge>
              </Dropdown.Toggle>
              <Dropdown.Menu className={darkMode ? 'bg-dark text-light' : ''}>
                <Dropdown.Item as={Link} to={`/dashboard/${role}`} onClick={handleNavClick}>
                  <i className="fas fa-tachometer-alt me-2"></i> Dashboard
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/profile" onClick={handleNavClick}>
                  <i className="fas fa-user me-2"></i> Profil
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/history" onClick={handleNavClick}>
                  <i className="fas fa-history me-2"></i> Riwayat
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-2 text-danger"></i> Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <Button
              as={Link}
              to="/auth"
              variant="primary"
              size="sm"
              className="ms-2 rounded-pill"
              onClick={handleNavClick}
            >
              <i className="fas fa-sign-in-alt me-1"></i> Login
            </Button>
          )}
        </Navbar.Collapse>
      </Container>

      {/* CSS untuk active menu */}
      <style jsx>{`
        .navbar-nav .nav-link.active {
          color: var(--bs-primary) !important;
          font-weight: 600;
        }
        .dark-mode .navbar-nav .nav-link.active {
          color: #818cf8 !important;
        }
      `}</style>
    </Navbar>
  );
};

export default Navigation;