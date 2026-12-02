// src/auth/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Badge } from 'react-bootstrap';
import { useAuth } from './AuthContext';
import { trackPageView } from '../utils/analytics';

const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [stats, setStats] = useState({
    searches: 0,
    saved: 0,
    exports: 0,
    joined: ''
  });

  useEffect(() => {
    trackPageView('Profile Page');
    
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || ''
      });
      
      // Mock stats (in production, fetch from API)
      setStats({
        searches: 156,
        saved: 12,
        exports: 24,
        joined: user.created_at || '2024-01-01'
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const result = await updateProfile(formData.name);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Update error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Container className="py-5 text-center">
        <Alert variant="warning">
          <h4 className="alert-heading">
            <i className="fas fa-exclamation-triangle me-2"></i>
            Akses Ditolak
          </h4>
          <p>Silakan login untuk mengakses halaman profil.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Body className="text-center">
              <div className="mb-4">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" 
                     style={{ width: '120px', height: '120px', fontSize: '48px' }}>
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <h4 className="fw-bold mb-1">{user.name}</h4>
                <p className="text-muted mb-3">{user.email}</p>
                <Badge bg={user.role === 'admin' ? 'danger' : 'primary'} className="fs-6 p-2">
                  <i className="fas fa-user me-1"></i>
                  {user.role === 'admin' ? 'Administrator' : 'Premium User'}
                </Badge>
              </div>
              
              <div className="border-top pt-3">
                <div className="d-flex justify-content-between mb-2">
                  <span>Total Pencarian</span>
                  <strong>{stats.searches}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Saved Searches</span>
                  <strong>{stats.saved}</strong>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Data Exports</span>
                  <strong>{stats.exports}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Bergabung</span>
                  <strong>{new Date(stats.joined).toLocaleDateString('id-ID')}</strong>
                </div>
              </div>
              
              <Button 
                variant="outline-danger" 
                className="mt-4 w-100"
                onClick={logout}
              >
                <i className="fas fa-sign-out-alt me-2"></i>
                Logout
              </Button>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={8}>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              <Card.Title className="mb-4">
                <i className="fas fa-user-edit me-2"></i>
                Edit Profil
              </Card.Title>
              
              {success && (
                <Alert variant="success" className="mb-4">
                  <i className="fas fa-check-circle me-2"></i>
                  Profil berhasil diperbarui!
                </Alert>
              )}
              
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Nama Lengkap</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Nama lengkap"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        value={formData.email}
                        disabled
                        readOnly
                      />
                      <Form.Text className="text-muted">
                        Email tidak dapat diubah
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>
                
                <div className="d-flex justify-content-between mt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Menyimpan...
                      </>
                    ) : (
                      'Simpan Perubahan'
                    )}
                  </Button>
                  
                  <Button variant="outline-secondary">
                    <i className="fas fa-key me-2"></i>
                    Ubah Password
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
          
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title className="mb-4">
                <i className="fas fa-cog me-2"></i>
                Pengaturan Akun
              </Card.Title>
              
              <div className="border rounded p-3 mb-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="mb-1">Email Notifikasi</h6>
                    <p className="mb-0 text-muted small">
                      Terima notifikasi tender baru via email
                    </p>
                  </div>
                  <Form.Check 
                    type="switch"
                    id="email-notifications"
                    defaultChecked
                  />
                </div>
              </div>
              
              <div className="border rounded p-3 mb-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="mb-1">Analytics Dashboard</h6>
                    <p className="mb-0 text-muted small">
                      Aktifkan analytics untuk semua pencarian
                    </p>
                  </div>
                  <Form.Check 
                    type="switch"
                    id="analytics-dashboard"
                    defaultChecked
                  />
                </div>
              </div>
              
              <div className="border rounded p-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="mb-1">Export Data Otomatis</h6>
                    <p className="mb-0 text-muted small">
                      Simpan hasil export secara otomatis
                    </p>
                  </div>
                  <Form.Check 
                    type="switch"
                    id="auto-export"
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ProfilePage;