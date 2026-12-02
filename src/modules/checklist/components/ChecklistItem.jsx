// src/modules/checklist/components/ChecklistItem.jsx
import React, { useState } from 'react';
import { Card, Badge, Button, Form, Modal } from 'react-bootstrap';

const ChecklistItem = ({ 
  item, 
  status, 
  notes, 
  referenceLink, 
  onUpdate,
  darkMode 
}) => {
  const [showModal, setShowModal] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(status || 'pending');
  const [currentNotes, setCurrentNotes] = useState(notes || '');
  const [currentLink, setCurrentLink] = useState(referenceLink || '');

  const statusOptions = [
    { value: 'pending', label: 'Belum', icon: 'fa-clock', color: 'secondary' },
    { value: 'done', label: 'Selesai', icon: 'fa-check-circle', color: 'success' },
    { value: 'not_applicable', label: 'Tidak Relevan', icon: 'fa-ban', color: 'secondary' }
  ];

  const getStatusBadge = () => {
    const option = statusOptions.find(opt => opt.value === currentStatus);
    return (
      <Badge bg={option?.color || 'secondary'} className="px-2 py-1">
        <i className={`fas ${option?.icon} me-1`}></i>
        {option?.label}
      </Badge>
    );
  };

  const handleSave = () => {
    onUpdate(item.id, currentStatus, currentNotes, currentLink);
    setShowModal(false);
  };

  return (
    <>
      <Card 
        className={`mb-2 transition-all ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
        style={{ cursor: 'pointer' }}
        onClick={() => setShowModal(true)}
      >
        <Card.Body className="py-3">
          <div className="d-flex justify-content-between align-items-start">
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                <Badge bg="info" className="px-2 py-1">
                  {item.category}
                </Badge>
                {getStatusBadge()}
                {item.isRequired && (
                  <Badge bg="danger" className="px-2 py-1">
                    <i className="fas fa-star-of-life me-1"></i>
                    Wajib
                  </Badge>
                )}
              </div>
              <div className="fw-semibold mb-1">{item.item}</div>
              <div className="small text-muted">{item.description}</div>
              {referenceLink && (
                <div className="mt-1">
                  <a 
                    href={referenceLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="small text-primary text-decoration-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <i className="fas fa-external-link-alt me-1"></i>
                    Lihat Referensi
                  </a>
                </div>
              )}
            </div>
            <div className="ms-3">
              <i className="fas fa-chevron-right text-muted"></i>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Modal Edit Item */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton className={darkMode ? 'bg-dark text-light border-secondary' : ''}>
          <Modal.Title>
            <i className="fas fa-edit me-2 text-primary"></i>
            {item.item}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className={darkMode ? 'bg-dark text-light' : ''}>
          <div className="mb-3">
            <Badge bg="info">{item.category}</Badge>
            {item.isRequired && (
              <Badge bg="danger" className="ms-2">
                <i className="fas fa-star-of-life me-1"></i>
                Wajib
              </Badge>
            )}
          </div>
          
          <p className="mb-3">{item.description}</p>
          
          {item.reference && (
            <div className="mb-3 p-2 rounded-3 bg-light bg-opacity-10">
              <small className="text-muted">
                <i className="fas fa-book me-1"></i>
                Referensi: {item.reference}
              </small>
            </div>
          )}

          <Form.Group className="mb-3">
            <Form.Label>Status Pemenuhan</Form.Label>
            <div className="d-flex gap-2 flex-wrap">
              {statusOptions.map((opt) => (
                <Button
                  key={opt.value}
                  variant={currentStatus === opt.value ? opt.color : 'outline-secondary'}
                  size="sm"
                  onClick={() => setCurrentStatus(opt.value)}
                  className="rounded-pill"
                >
                  <i className={`fas ${opt.icon} me-1`}></i>
                  {opt.label}
                </Button>
              ))}
            </div>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              <i className="fas fa-sticky-note me-1"></i>
              Catatan (opsional)
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={currentNotes}
              onChange={(e) => setCurrentNotes(e.target.value)}
              placeholder="Tambahkan catatan atau dokumentasi..."
              className={darkMode ? 'bg-dark text-light' : ''}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              <i className="fas fa-link me-1"></i>
              Link Referensi (opsional)
            </Form.Label>
              <Form.Control
              type="url"
              value={currentLink}
              onChange={(e) => setCurrentLink(e.target.value)}
              placeholder="https://..."
              className={darkMode ? 'bg-dark text-light' : ''}
            />
            <Form.Text className="text-muted">
              Masukkan link ke dokumen pendukung atau referensi
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className={darkMode ? 'bg-dark border-secondary' : ''}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            <i className="fas fa-times me-1"></i>
            Tutup
          </Button>
          <Button variant="primary" onClick={handleSave}>
            <i className="fas fa-save me-1"></i>
            Simpan
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ChecklistItem;