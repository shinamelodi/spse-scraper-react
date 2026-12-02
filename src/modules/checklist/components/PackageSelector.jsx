// src/modules/checklist/components/PackageSelector.jsx
import React, { useState } from 'react';
import { Card, Button, Modal, Form, Alert } from 'react-bootstrap';

const PackageSelector = ({ 
  packages, 
  selectedPackageId, 
  onSelectPackage, 
  onCreatePackage,
  onDeletePackage,
  darkMode 
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPackageName, setNewPackageName] = useState('');
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);

  const handleCreate = () => {
    if (!newPackageName.trim()) {
      setError('Nama paket tidak boleh kosong');
      return;
    }
    onCreatePackage(newPackageName.trim());
    setNewPackageName('');
    setShowCreateModal(false);
    setError('');
  };

  const handleDeleteClick = (pkg) => {
    setPackageToDelete(pkg);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (packageToDelete) {
      onDeletePackage(packageToDelete.id);
      setShowDeleteConfirm(false);
      setPackageToDelete(null);
    }
  };

  return (
    <Card className={`mb-4 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0">
            <i className="fas fa-box me-2 text-primary"></i>
            Pilih / Buat Paket Pekerjaan
          </h6>
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => setShowCreateModal(true)}
          >
            <i className="fas fa-plus me-1"></i>
            Paket Baru
          </Button>
        </div>

        {packages.length === 0 ? (
          <Alert variant="info" className="text-center mb-0">
            <i className="fas fa-info-circle me-2"></i>
            Belum ada paket. Klik "Paket Baru" untuk membuat checklist.
          </Alert>
        ) : (
          <div className="d-flex flex-wrap gap-2">
            {packages.map((pkg) => (
              <div 
                key={pkg.id}
                className={`border rounded-3 p-2 ${selectedPackageId === pkg.id ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary'}`}
                style={{ cursor: 'pointer', minWidth: '200px' }}
                onClick={() => onSelectPackage(pkg.id)}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <div className="flex-grow-1">
                    <div className="fw-semibold small">{pkg.name}</div>
                    <div className="d-flex justify-content-between align-items-center mt-1">
                      <small className="text-muted">
                        Progress: {pkg.progress || 0}%
                      </small>
                      {pkg.lastUpdated && (
                        <small className="text-muted ms-2">
                          <i className="fas fa-clock me-1"></i>
                          {new Date(pkg.lastUpdated).toLocaleDateString('id-ID')}
                        </small>
                      )}
                    </div>
                    <div className="progress mt-1" style={{ height: '4px' }}>
                      <div 
                        className="progress-bar bg-primary" 
                        style={{ width: `${pkg.progress || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    className="text-danger p-1 ms-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(pkg);
                    }}
                  >
                    <i className="fas fa-trash-alt"></i>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card.Body>

      {/* Modal Create Package */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} centered>
        <Modal.Header closeButton className={darkMode ? 'bg-dark text-light border-secondary' : ''}>
          <Modal.Title>
            <i className="fas fa-plus-circle me-2 text-primary"></i>
            Buat Paket Baru
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className={darkMode ? 'bg-dark text-light' : ''}>
          {error && <Alert variant="danger" className="small">{error}</Alert>}
          <Form.Group>
            <Form.Label>Nama Paket Pekerjaan</Form.Label>
            <Form.Control
              type="text"
              placeholder="Contoh: Pembangunan Gedung Kantor PUPR"
              value={newPackageName}
              onChange={(e) => {
                setNewPackageName(e.target.value);
                setError('');
              }}
              autoFocus
            />
            <Form.Text className="text-muted">
              Masukkan nama paket yang akan dikerjakan.
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className={darkMode ? 'bg-dark border-secondary' : ''}>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            <i className="fas fa-save me-1"></i>
            Simpan
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal Delete Confirmation */}
      <Modal show={showDeleteConfirm} onHide={() => setShowDeleteConfirm(false)} centered>
        <Modal.Header closeButton className={darkMode ? 'bg-dark text-light border-secondary' : ''}>
          <Modal.Title>
            <i className="fas fa-trash-alt me-2 text-danger"></i>
            Hapus Paket
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className={darkMode ? 'bg-dark text-light' : ''}>
          <p>Apakah Anda yakin ingin menghapus paket:</p>
          <p className="fw-bold">"{packageToDelete?.name}"</p>
          <p className="text-danger small">Semua progress checklist akan hilang dan tidak dapat dikembalikan!</p>
        </Modal.Body>
        <Modal.Footer className={darkMode ? 'bg-dark border-secondary' : ''}>
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
            Batal
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            <i className="fas fa-trash-alt me-1"></i>
            Hapus
          </Button>
        </Modal.Footer>
      </Modal>
    </Card>
  );
};

export default PackageSelector;