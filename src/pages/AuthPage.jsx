// src/pages/AuthPage.jsx
import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [selectedRole, setSelectedRole] = useState('vendor');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    company_name: ''
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();

  const roles = [
    { value: 'ppk', label: 'PPK (Pejabat Pembuat Komitmen)', icon: 'fas fa-user-tie', color: 'primary', description: 'Persiapan pengadaan & kontrol kontrak' },
    { value: 'pokja', label: 'Pokja Pemilihan', icon: 'fas fa-users', color: 'success', description: 'Evaluasi penawaran & penetapan pemenang' },
    { value: 'vendor', label: 'Penyedia Jasa', icon: 'fas fa-building', color: 'info', description: 'Cari paket & penyiapan dokumen' }
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccessMsg('');
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');
  setSuccessMsg('');

  console.log('📝 FORM SUBMITTED', { isLogin, selectedRole, email: formData.email });

  if (!isLogin && formData.password !== formData.confirmPassword) {
    setError('Password tidak sama');
    setLoading(false);
    return;
  }

  if (isLogin) {
    console.log('🔐 Calling login function...');
    const result = await login(formData.email, formData.password, selectedRole);
    console.log('🔐 Login result:', result);
    
    if (!result.success) {
      setError(result.error);
      setLoading(false);
    }
  } else {
    const result = await register(formData, selectedRole);
    if (result.success) {
      setSuccessMsg('Registrasi berhasil! Silakan login.');
      setIsLogin(true);
      setFormData({ name: '', email: '', password: '', confirmPassword: '', company_name: '' });
    } else {
      setError(result.error);
    }
    setLoading(false);
  }
};

  return (
    <div className="py-5" style={{ minHeight: 'calc(100vh - 200px)', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className="shadow-lg border-0 rounded-4">
              <Card.Body className="p-4 p-lg-5">
                {/* Header */}
                <div className="text-center mb-4">
                  <div className="mb-3">
                    <i className="fas fa-gavel fa-3x text-primary"></i>
                  </div>
                  <h3 className="fw-bold mb-2">Procurement Insight</h3>
                  <p className="text-muted">
                    {isLogin ? 'Masuk ke akun Anda' : 'Daftar akun baru'}
                  </p>
                </div>

                {/* Role Selection - Hanya di halaman login */}
                {isLogin && (
                  <div className="mb-4">
                    <label className="form-label fw-semibold mb-3">
                      <i className="fas fa-user-tag me-2"></i>
                      Login Sebagai
                    </label>
                    <div className="d-flex flex-column gap-2">
                      {roles.map((role) => (
                        <div
                          key={role.value}
                          className={`border rounded-3 p-3 cursor-pointer transition-all ${selectedRole === role.value ? `border-${role.color} bg-${role.color}-bg` : 'border-secondary'}`}
                          style={{ cursor: 'pointer', backgroundColor: selectedRole === role.value ? `rgba(var(--bs-${role.color}-rgb), 0.1)` : 'transparent' }}
                          onClick={() => setSelectedRole(role.value)}
                        >
                          <div className="d-flex align-items-center">
                            <div className={`me-3 p-2 rounded-circle ${selectedRole === role.value ? `bg-${role.color} text-white` : 'bg-light'}`}>
                              <i className={`${role.icon} fa-fw`}></i>
                            </div>
                            <div className="flex-grow-1">
                              <div className="fw-semibold">{role.label}</div>
                              <div className="small text-muted">{role.description}</div>
                            </div>
                            <div>
                              {selectedRole === role.value && (
                                <i className={`fas fa-check-circle text-${role.color} fa-lg`}></i>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Form onSubmit={handleSubmit}>
                  {!isLogin && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Nama Lengkap</Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Masukkan nama lengkap"
                          required
                        />
                      </Form.Group>

                      {selectedRole === 'vendor' && (
                        <Form.Group className="mb-3">
                          <Form.Label>Nama Perusahaan</Form.Label>
                          <Form.Control
                            type="text"
                            name="company_name"
                            value={formData.company_name}
                            onChange={handleChange}
                            placeholder="Masukkan nama perusahaan"
                          />
                        </Form.Group>
                      )}

                      <Form.Group className="mb-3">
                        <Form.Label>Role Registrasi</Form.Label>
                        <div className="d-flex gap-3">
                          {roles.map((role) => (
                            <Button
                              key={role.value}
                              type="button"
                              variant={selectedRole === role.value ? role.color : 'outline-secondary'}
                              size="sm"
                              onClick={() => setSelectedRole(role.value)}
                              className="flex-grow-1"
                            >
                              <i className={`${role.icon} me-1`}></i>
                              {role.label.split(' ')[0]}
                            </Button>
                          ))}
                        </div>
                      </Form.Group>
                    </>
                  )}

                  <Form.Group className="mb-3">
                    <Form.Label>
                      <i className="fas fa-envelope me-2"></i>Email
                    </Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="contoh@email.com"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>
                      <i className="fas fa-lock me-2"></i>Password
                    </Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimal 6 karakter"
                      required
                    />
                  </Form.Group>

                  {!isLogin && (
                    <Form.Group className="mb-3">
                      <Form.Label>
                        <i className="fas fa-check-circle me-2"></i>Konfirmasi Password
                      </Form.Label>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Ketik ulang password"
                        required
                      />
                    </Form.Group>
                  )}

                  {error && (
                    <Alert variant="danger" className="small">
                      <i className="fas fa-exclamation-circle me-2"></i>
                      {error}
                    </Alert>
                  )}

                  {successMsg && (
                    <Alert variant="success" className="small">
                      <i className="fas fa-check-circle me-2"></i>
                      {successMsg}
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    className="w-100 py-2 mb-3 fw-semibold"
                    disabled={loading}
                  >
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-2"></span> Memproses...</>
                    ) : (
                      <><i className={`fas ${isLogin ? 'fa-sign-in-alt' : 'fa-user-plus'} me-2`}></i> {isLogin ? 'Masuk' : 'Daftar'}</>
                    )}
                  </Button>

                  <div className="text-center">
                    <Button
                      variant="link"
                      onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                        setSuccessMsg('');
                        setFormData({ name: '', email: '', password: '', confirmPassword: '', company_name: '' });
                      }}
                      className="text-decoration-none"
                    >
                      {isLogin ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Login di sini'}
                    </Button>
                  </div>
                </Form>

                {/* Demo Account Info */}
                <div className="mt-4 pt-3 border-top">
                  <p className="small text-muted text-center mb-2">
                    <i className="fas fa-info-circle me-1"></i>
                    <strong>Akun Demo:</strong>
                  </p>
                  <div className="small text-muted">
                    <div className="row">
                      <div className="col-12 mb-1">
                        <i className="fas fa-user-tie text-primary me-2"></i>
                        <strong>PPK:</strong> ppk@demo.com / ppk123
                      </div>
                      <div className="col-12 mb-1">
                        <i className="fas fa-users text-success me-2"></i>
                        <strong>Pokja:</strong> pokja@demo.com / pokja123
                      </div>
                      <div className="col-12">
                        <i className="fas fa-building text-info me-2"></i>
                        <strong>Vendor:</strong> vendor@demo.com / vendor123
                      </div>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AuthPage;