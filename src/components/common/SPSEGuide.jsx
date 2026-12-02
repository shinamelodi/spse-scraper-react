// src/components/common/SPSEGuide.jsx
import React, { useState } from 'react';
import { Button, Modal, Alert, ListGroup } from 'react-bootstrap';

const SPSEGuide = ({ url, kodeTender, lpseName, children, variant = 'outline-primary' }) => {
  const [showModal, setShowModal] = useState(false);
  
  const lpseCode = url ? url.split('/')[3] || 'pu' : 'pu';
  const baseUrl = `https://spse.inaproc.id/${lpseCode}`;
  
  const steps = [
    {
      step: 1,
      title: 'Buka SPSE',
      description: `Kunjungi ${lpseName || `LPSE ${lpseCode.toUpperCase()}`}`,
      link: baseUrl,
      buttonText: 'Buka SPSE'
    },
    {
      step: 2,
      title: 'Pilih Menu',
      description: 'Pilih menu "Pencarian" atau "Lelang"',
      instruction: 'Cari tombol "Pencarian" di halaman utama'
    },
    {
      step: 3,
      title: 'Masukkan Kode',
      description: `Masukkan kode tender: ${kodeTender}`,
      instruction: 'Tempel kode di kolom pencarian'
    },
    {
      step: 4,
      title: 'Lihat Hasil',
      description: 'Klik pada hasil pencarian untuk melihat detail',
      instruction: 'Scroll untuk menemukan paket yang sesuai'
    }
  ];
  
  const handleDirectOpen = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setShowModal(true);
  };
  
  const copyKodeTender = () => {
    navigator.clipboard.writeText(kodeTender);
    alert('Kode tender disalin!');
  };
  
  return (
    <>
      <Button
        variant={variant}
        size="sm"
        onClick={() => setShowModal(true)}
        title={`Buka ${kodeTender} di SPSE`}
      >
        {children || 'Buka SPSE'}
      </Button>
      
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            <i className="fas fa-external-link-alt me-2"></i>
            Panduan Membuka SPSE
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info">
            <i className="fas fa-info-circle me-2"></i>
            SPSE sering memblokir akses langsung. Ikuti langkah-langkah berikut:
          </Alert>
          
          <div className="mb-3">
            <h5>Kode Tender:</h5>
            <div className="d-flex align-items-center gap-2">
              <code className="p-2 bg-light rounded flex-grow-1">{kodeTender}</code>
              <Button variant="outline-secondary" size="sm" onClick={copyKodeTender}>
                <i className="fas fa-copy"></i> Salin
              </Button>
            </div>
          </div>
          
          <ListGroup variant="flush">
            {steps.map((step) => (
              <ListGroup.Item key={step.step}>
                <div className="d-flex">
                  <div className="me-3">
                    <span className="badge bg-primary rounded-circle" style={{ width: '30px', height: '30px', lineHeight: '30px' }}>
                      {step.step}
                    </span>
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="mb-1">{step.title}</h6>
                    <p className="mb-1">{step.description}</p>
                    {step.instruction && (
                      <small className="text-muted">{step.instruction}</small>
                    )}
                    {step.link && (
                      <div className="mt-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          href={step.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <i className="fas fa-external-link-alt me-1"></i>
                          {step.buttonText}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
          
          <div className="mt-4 p-3 bg-light rounded">
            <h6>Atau coba buka langsung:</h6>
            <div className="d-flex gap-2">
              <Button 
                variant="primary" 
                onClick={handleDirectOpen}
                className="flex-grow-1"
              >
                <i className="fas fa-rocket me-1"></i>
                Buka Langsung
              </Button>
              <Button 
                variant="outline-secondary"
                onClick={() => window.open(baseUrl, '_blank')}
              >
                <i className="fas fa-home me-1"></i>
                Halaman Utama
              </Button>
            </div>
            <small className="text-muted d-block mt-2">
              Catatan: Akses langsung mungkin ditolak oleh SPSE. Gunakan panduan di atas jika terjadi masalah.
            </small>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Tutup
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default SPSEGuide;