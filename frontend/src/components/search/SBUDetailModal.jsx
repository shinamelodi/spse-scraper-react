// src/components/search/SBUDetailModal.jsx
import React, { useState, useEffect } from 'react';
import { Modal, Button, Row, Col, Badge, Spinner } from 'react-bootstrap';

const SBUDetailModal = ({ show, onHide, encodedId }) => {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (show && encodedId) {
      fetchDetail();
    }
  }, [show, encodedId]);
  
  const fetchDetail = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/lpjk/sbu/detail/${encodedId}`
      );
      const data = await response.json();
      
      if (data.status === 'success') {
        setDetail(data.data);
        setError(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Gagal memuat detail');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-certificate text-primary me-2"></i>
          Detail SBU
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Memuat detail...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : detail ? (
          <>
            <Row className="mb-3">
              <Col>
                <h5 className="text-primary">{detail.nama_perusahaan}</h5>
                <div className="d-flex gap-2 mb-2">
                  <Badge bg="info">NPWP: {detail.npwp}</Badge>
                  <Badge bg="success">{detail.kualifikasi}</Badge>
                  <Badge bg="warning">{detail.klasifikasi}</Badge>
                </div>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <h6 className="border-bottom pb-2">Informasi Perusahaan</h6>
                <table className="table table-sm">
                  <tbody>
                    <tr>
                      <th width="120">Alamat</th>
                      <td>{detail.alamat}</td>
                    </tr>
                    <tr>
                      <th>Kota</th>
                      <td>{detail.kota}</td>
                    </tr>
                    <tr>
                      <th>Provinsi</th>
                      <td>{detail.provinsi}</td>
                    </tr>
                    <tr>
                      <th>Telepon</th>
                      <td>{detail.telepon}</td>
                    </tr>
                    <tr>
                      <th>Email</th>
                      <td>{detail.email}</td>
                    </tr>
                  </tbody>
                </table>
              </Col>
              
              <Col md={6}>
                <h6 className="border-bottom pb-2">Informasi Sertifikat</h6>
                <table className="table table-sm">
                  <tbody>
                    <tr>
                      <th width="120">No Sertifikat</th>
                      <td>{detail.no_sertifikat}</td>
                    </tr>
                    <tr>
                      <th>Bidang Usaha</th>
                      <td>{detail.bidang_usaha}</td>
                    </tr>
                    <tr>
                      <th>Masa Berlaku</th>
                      <td>{detail.masa_berlaku}</td>
                    </tr>
                    <tr>
                      <th>Sumber</th>
                      <td>{detail.sumber}</td>
                    </tr>
                    <tr>
                      <th>Update</th>
                      <td>{new Date(detail.timestamp).toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </Col>
            </Row>
            
            <div className="mt-3 text-center">
              <Button 
                variant="outline-primary"
                onClick={() => window.open(detail.url_detail, '_blank')}
              >
                <i className="fas fa-external-link-alt me-2"></i>
                Buka di LPJK
              </Button>
            </div>
          </>
        ) : null}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Tutup
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default SBUDetailModal;