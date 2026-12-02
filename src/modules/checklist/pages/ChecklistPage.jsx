// src/modules/checklist/pages/ChecklistPage.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import checklistService from '../services/checklistService';
import { getChecklistByRoleAndModule, getAllModules } from '../data/checklistTemplates';
import PackageSelector from '../components/PackageSelector';
import ChecklistProgress from '../components/ChecklistProgress';
import ChecklistItem from '../components/ChecklistItem';

const ChecklistPage = () => {
  const { role: roleParam, module: moduleParam } = useParams();
  const { role: userRole } = useAuth();
  const navigate = useNavigate();
  
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [template, setTemplate] = useState(null);
  const [statistics, setStatistics] = useState({ total: 0, done: 0, pending: 0, notApplicable: 0, percentage: 0 });

  // Validasi role
  const currentRole = roleParam || userRole;
  const moduleConfig = getAllModules()[currentRole]?.find(m => m.id === moduleParam);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true' || document.body.classList.contains('dark-mode');
    setDarkMode(isDark);
    
    const observer = new MutationObserver(() => {
      setDarkMode(document.body.classList.contains('dark-mode'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Validasi module
    if (!moduleConfig && moduleParam) {
      navigate(`/dashboard/${currentRole}`);
      return;
    }
    
    // Load template
    const templateData = getChecklistByRoleAndModule(currentRole, moduleParam);
    if (templateData) {
      setTemplate(templateData);
    }
    
    // Load packages
    const savedPackages = checklistService.getAllPackages(currentRole, moduleParam);
    setPackages(savedPackages);
    
    // Load last selected package
    const lastPackageId = localStorage.getItem(`last_package_${currentRole}_${moduleParam}`);
    if (lastPackageId && savedPackages.some(p => p.id === lastPackageId)) {
      setSelectedPackageId(lastPackageId);
    } else if (savedPackages.length > 0) {
      setSelectedPackageId(savedPackages[0].id);
    }
    
    setLoading(false);
  }, [currentRole, moduleParam, moduleConfig, navigate]);

  useEffect(() => {
    if (selectedPackageId) {
      const pkg = checklistService.getProgress(selectedPackageId, currentRole, moduleParam);
      setSelectedPackage(pkg);
      
      if (template) {
        const stats = checklistService.getStatistics(pkg, template.items);
        setStatistics(stats);
      }
      
      localStorage.setItem(`last_package_${currentRole}_${moduleParam}`, selectedPackageId);
    }
  }, [selectedPackageId, template, currentRole, moduleParam]);

  const handleCreatePackage = (packageName) => {
    const newPackageId = `${Date.now()}`;
    checklistService.updatePackage(newPackageId, currentRole, moduleParam, packageName);
    
    const updatedPackages = checklistService.getAllPackages(currentRole, moduleParam);
    setPackages(updatedPackages);
    setSelectedPackageId(newPackageId);
  };

  const handleSelectPackage = (packageId) => {
    setSelectedPackageId(packageId);
  };

  const handleDeletePackage = (packageId) => {
    checklistService.deleteProgress(packageId, currentRole, moduleParam);
    
    const updatedPackages = checklistService.getAllPackages(currentRole, moduleParam);
    setPackages(updatedPackages);
    
    if (selectedPackageId === packageId) {
      if (updatedPackages.length > 0) {
        setSelectedPackageId(updatedPackages[0].id);
      } else {
        setSelectedPackageId(null);
        setSelectedPackage(null);
      }
    }
  };

  const handleUpdateItem = (checklistId, status, notes, referenceLink) => {
    if (selectedPackageId) {
      checklistService.updateItem(
        selectedPackageId, 
        currentRole, 
        moduleParam, 
        checklistId, 
        status, 
        notes, 
        referenceLink
      );
      
      // Update selected package
      const updatedPackage = checklistService.getProgress(selectedPackageId, currentRole, moduleParam);
      setSelectedPackage(updatedPackage);
      
      // Update statistics
      if (template) {
        const stats = checklistService.getStatistics(updatedPackage, template.items);
        setStatistics(stats);
      }
      
      // Update packages list
      const updatedPackages = checklistService.getAllPackages(currentRole, moduleParam);
      setPackages(updatedPackages);
    }
  };

  const handleUpdatePackageName = (newName) => {
    if (selectedPackageId) {
      checklistService.updatePackage(selectedPackageId, currentRole, moduleParam, newName);
      
      const updatedPackage = checklistService.getProgress(selectedPackageId, currentRole, moduleParam);
      setSelectedPackage(updatedPackage);
      
      const updatedPackages = checklistService.getAllPackages(currentRole, moduleParam);
      setPackages(updatedPackages);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Anggaran': 'danger',
      'Dokumen': 'primary',
      'Jadwal': 'warning',
      'Kelembagaan': 'info',
      'Peserta': 'success',
      'Serah Terima': 'success',
      'Pelaksanaan': 'primary',
      'Keuangan': 'warning',
      'Laporan': 'info',
      'Perubahan': 'secondary',
      'Penutupan': 'dark',
      'Pembukaan': 'info',
      'Administrasi': 'primary',
      'Teknis': 'success',
      'Harga': 'warning',
      'Kualifikasi': 'danger',
      'Penetapan': 'success',
      'Dokumentasi': 'secondary',
      'Legalitas': 'danger'
    };
    return colors[category] || 'secondary';
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Memuat checklist...</p>
      </Container>
    );
  }

  if (!moduleConfig) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="danger">
          <i className="fas fa-exclamation-triangle me-2"></i>
          Modul tidak ditemukan untuk role ini.
        </Alert>
        <Button variant="primary" onClick={() => navigate(`/dashboard/${currentRole}`)}>
          <i className="fas fa-arrow-left me-2"></i>
          Kembali ke Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <div className={`py-4 ${darkMode ? 'bg-dark text-light' : 'bg-light'}`} style={{ minHeight: 'calc(100vh - 200px)' }}>
      <Container>
        {/* Header */}
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h2 className="fw-bold mb-2">
                <i className={`${template?.icon || 'fas fa-list'} me-2 text-primary`}></i>
                {template?.name || 'Checklist'}
              </h2>
              <p className={darkMode ? 'text-secondary' : 'text-muted'}>
                <i className="fas fa-user-tag me-1"></i>
                Role: {currentRole === 'ppk' ? 'PPK' : currentRole === 'pokja' ? 'Pokja' : 'Vendor'}
                <span className="mx-2">•</span>
                <i className="fas fa-folder me-1"></i>
                Modul: {moduleConfig.name}
              </p>
            </div>
            <Button 
              variant="outline-primary" 
              onClick={() => navigate(`/dashboard/${currentRole}`)}
            >
              <i className="fas fa-arrow-left me-2"></i>
              Kembali ke Dashboard
            </Button>
          </div>
        </div>

        {/* Package Selector */}
        <PackageSelector
          packages={packages}
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackage}
          onCreatePackage={handleCreatePackage}
          onDeletePackage={handleDeletePackage}
          darkMode={darkMode}
        />

        {selectedPackageId && selectedPackage && template ? (
          <Row>
            <Col lg={8}>
              {/* Checklist Items */}
              <Card className={`mb-4 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
                <Card.Header className={darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <i className="fas fa-list-check me-2 text-primary"></i>
                      <strong>Daftar Checklist</strong>
                    </div>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="text-primary p-0"
                      onClick={() => handleUpdatePackageName(prompt('Masukkan nama paket:', selectedPackage.packageName) || selectedPackage.packageName)}
                    >
                      <i className="fas fa-edit me-1"></i>
                      Edit Nama Paket
                    </Button>
                  </div>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <Badge bg="primary" className="p-2">
                      <i className="fas fa-box me-1"></i>
                      Paket: {selectedPackage.packageName || 'Belum diberi nama'}
                    </Badge>
                  </div>
                  
                  {/* Group by category */}
                  {Object.entries(
                    template.items.reduce((groups, item) => {
                      if (!groups[item.category]) groups[item.category] = [];
                      groups[item.category].push(item);
                      return groups;
                    }, {})
                  ).map(([category, items]) => (
                    <div key={category} className="mb-4">
                      <h6 className="fw-bold mb-3">
                        <Badge bg={getCategoryColor(category)} className="px-3 py-2">
                          <i className="fas fa-tag me-1"></i>
                          {category}
                        </Badge>
                      </h6>
                      {items.map((item) => {
                        const itemStatus = selectedPackage.items[item.id] || { status: 'pending', notes: '', referenceLink: '' };
                        return (
                          <ChecklistItem
                            key={item.id}
                            item={item}
                            status={itemStatus.status}
                            notes={itemStatus.notes}
                            referenceLink={itemStatus.referenceLink}
                            onUpdate={handleUpdateItem}
                            darkMode={darkMode}
                          />
                        );
                      })}
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
            
            <Col lg={4}>
              {/* Progress Summary */}
              <ChecklistProgress statistics={statistics} darkMode={darkMode} />
              
              {/* Tips Card */}
              <Card className={`${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
                <Card.Header className={darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}>
                  <i className="fas fa-lightbulb me-2 text-warning"></i>
                  <strong>Tips</strong>
                </Card.Header>
                <Card.Body>
                  <ul className="small mb-0 ps-3">
                    <li className="mb-2">Klik pada item checklist untuk mengedit status</li>
                    <li className="mb-2">Tandai item sebagai <strong className="text-success">Selesai</strong> jika sudah dipenuhi</li>
                    <li className="mb-2">Tandai sebagai <strong className="text-secondary">Tidak Relevan</strong> jika tidak diperlukan</li>
                    <li className="mb-2">Tambahkan catatan atau link referensi untuk dokumentasi</li>
                    <li>Progress akan tersimpan secara otomatis</li>
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        ) : (
          <Card className={`text-center py-5 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
            <Card.Body>
              <i className="fas fa-folder-open fa-4x text-muted mb-3"></i>
              <h5>Belum Ada Paket</h5>
              <p className="text-muted">
                Silakan buat paket pekerjaan terlebih dahulu untuk memulai checklist.
              </p>
              <Button 
                variant="primary" 
                onClick={() => handleCreatePackage(prompt('Masukkan nama paket:', 'Paket Baru') || 'Paket Baru')}
              >
                <i className="fas fa-plus me-2"></i>
                Buat Paket Baru
              </Button>
            </Card.Body>
          </Card>
        )}
      </Container>
    </div>
  );
};

export default ChecklistPage;