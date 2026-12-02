// src/saved/SavedSearches.jsx
import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Table, Button, 
  Badge, Alert, Spinner, Modal, Form 
} from 'react-bootstrap';
import { useAuth } from '../auth/AuthContext';
import { trackPageView } from '../utils/analytics';

const SavedSearches = () => {
  const [savedSearches, setSavedSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [searchToDelete, setSearchToDelete] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    trackPageView('Saved Searches');
    fetchSavedSearches();
  }, []);

  const fetchSavedSearches = async () => {
    try {
      const token = localStorage.getItem('spse_token');
      if (!token) {
        setError('Anda perlu login untuk melihat pencarian tersimpan');
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:5000/api/saved/searches', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSavedSearches(data.data || []);
      } else if (response.status === 401) {
        setError('Sesi telah berakhir. Silakan login kembali.');
      } else {
        throw new Error('Gagal mengambil data pencarian');
      }
    } catch (error) {
      setError(error.message);
      console.error('Error fetching saved searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (search) => {
    setSearchToDelete(search);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!searchToDelete) return;

    try {
      const token = localStorage.getItem('spse_token');
      const response = await fetch(`http://localhost:5000/api/saved/searches/${searchToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        // Remove from state
        setSavedSearches(prev => prev.filter(s => s.id !== searchToDelete.id));
        setShowDeleteModal(false);
        setSearchToDelete(null);
      } else {
        throw new Error('Gagal menghapus pencarian');
      }
    } catch (error) {
      console.error('Error deleting search:', error);
      alert('Gagal menghapus pencarian');
    }
  };

  const handleSearchAgain = (search) => {
    // Navigate based on search type
    const params = search.parameters || {};
    if (search.search_type === 'vendor') {
      window.location.href = `/pemenang?vendor=${encodeURIComponent(search.query)}&tahun=${params.tahun || '2026'}&mode=${params.mode || 'pupr'}`;
    } else {
      window.location.href = `/nasional?keyword=${encodeURIComponent(search.query)}&tahun=${params.tahun || '2026'}`;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSearchTypeLabel = (type) => {
    switch (type) {
      case 'vendor': return 'Vendor';
      case 'package': return 'Paket';
      default: return type;
    }
  };

  const getSearchTypeColor = (type) => {
    switch (type) {
      case 'vendor': return 'primary';
      case 'package': return 'info';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Memuat pencarian yang disimpan...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="header-gradient mb-4 p-4 rounded" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        <Row className="align-items-center">
          <Col md={8}>
            <h1 className="display-6 fw-bold text-white mb-2">
              <i className="bi bi-bookmark me-3"></i>Pencarian Tersimpan
            </h1>
            <p className="lead mb-0 text-white opacity-90">
              Kelola pencarian favorit Anda untuk akses cepat
              <Badge bg="light" text="dark" className="ms-2">
                <i className="bi bi-person me-1"></i>{user?.name || 'User'}
              </Badge>
            </p>
          </Col>
          <Col md={4} className="text-md-end">
            <Badge bg="light" text="dark" className="fs-6">
              {savedSearches.length} Pencarian
            </Badge>
          </Col>
        </Row>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Error
          </Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" size="sm" onClick={fetchSavedSearches}>
            Coba Lagi
          </Button>
        </Alert>
      )}

      {/* Empty State */}
      {savedSearches.length === 0 && !error ? (
        <Card className="text-center py-5">
          <Card.Body>
            <div className="mb-4">
              <i className="bi bi-bookmark fa-4x text-muted mb-3"></i>
              <h4>Belum ada pencarian tersimpan</h4>
              <p className="text-muted">
                Pencarian yang Anda simpan akan muncul di sini.
                Cari vendor atau paket terlebih dahulu dan klik tombol "Simpan Pencarian".
              </p>
              <div className="mt-4">
                <Button variant="primary" href="/pemenang" className="me-3">
                  <i className="bi bi-search me-2"></i>
                  Cari Vendor
                </Button>
                <Button variant="outline-primary" href="/nasional">
                  <i className="bi bi-search me-2"></i>
                  Cari Paket
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      ) : (
        /* Saved Searches Table */
        <Row>
          <Col>
            <Card className="shadow-sm">
              <Card.Body>
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead>
                      <tr>
                        <th style={{ width: '10%' }}>Tipe</th>
                        <th style={{ width: '25%' }}>Pencarian</th>
                        <th style={{ width: '20%' }}>Parameter</th>
                        <th style={{ width: '15%' }}>Tanggal</th>
                        <th style={{ width: '10%' }}>Hasil</th>
                        <th style={{ width: '20%' }} className="text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {savedSearches.map((search) => (
                        <tr key={search.id}>
                          <td>
                            <Badge bg={getSearchTypeColor(search.search_type)}>
                              {getSearchTypeLabel(search.search_type)}
                            </Badge>
                          </td>
                          <td className="fw-bold" style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {search.query}
                          </td>
                          <td>
                            <small>
                              <div><strong>Tahun:</strong> {search.parameters?.tahun || '2026'}</div>
                              {search.parameters?.mode && <div><strong>Mode:</strong> {search.parameters.mode}</div>}
                              {search.parameters?.limit && <div><strong>Limit:</strong> {search.parameters.limit}</div>}
                            </small>
                          </td>
                          <td>
                            <small className="text-muted">
                              {formatDate(search.created_at)}
                            </small>
                          </td>
                          <td>
                            {search.result_count > 0 ? (
                              <Badge bg="success">{search.result_count} hasil</Badge>
                            ) : (
                              <Badge bg="secondary">0 hasil</Badge>
                            )}
                          </td>
                          <td className="text-center">
                            <div className="d-flex justify-content-center gap-2">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => handleSearchAgain(search)}
                                title="Ulangi pencarian"
                              >
                                <i className="bi bi-arrow-repeat me-1"></i>
                                Ulangi
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => confirmDelete(search)}
                                title="Hapus pencarian"
                              >
                                <i className="bi bi-trash me-1"></i>
                                Hapus
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Tips */}
      <Alert variant="info" className="mt-4">
        <h6><i className="bi bi-info-circle me-2"></i>Tips:</h6>
        <ul className="mb-0">
          <li>Simpan pencarian yang sering digunakan untuk akses cepat</li>
          <li>Setiap akun memiliki maksimal 50 pencarian tersimpan</li>
          <li>Pencarian akan tersimpan selama 6 bulan</li>
          <li>Gunakan fitur "Ulangi" untuk melakukan pencarian yang sama dengan parameter yang disimpan</li>
        </ul>
      </Alert>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-exclamation-triangle text-warning me-2"></i>
            Konfirmasi Hapus
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Apakah Anda yakin ingin menghapus pencarian ini?</p>
          <div className="alert alert-warning">
            <strong>Pencarian:</strong> {searchToDelete?.query}<br />
            <strong>Tipe:</strong> {searchToDelete && getSearchTypeLabel(searchToDelete.search_type)}<br />
            <strong>Tanggal:</strong> {searchToDelete && formatDate(searchToDelete.created_at)}
          </div>
          <p className="text-muted small">
            Tindakan ini tidak dapat dibatalkan.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            <i className="bi bi-trash me-1"></i>
            Hapus
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default SavedSearches;