import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const ForgotPasswordPage = () => {
  const { forgotPassword, verifyResetToken, resetPassword } = useAuth();
  const { addNotification } = useNotification();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1); // 1: Request email, 2: Enter token, 3: Reset password
  const [formData, setFormData] = useState({
    email: '',
    resetToken: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [verifiedUser, setVerifiedUser] = useState(null);

  const validateEmail = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email diperlukan';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email tidak valid';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateToken = () => {
    const newErrors = {};
    
    if (!formData.resetToken.trim()) {
      newErrors.resetToken = 'Token reset diperlukan';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors = {};
    
    if (!formData.newPassword) {
      newErrors.newPassword = 'Password baru diperlukan';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Password minimal 6 karakter';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Konfirmasi password diperlukan';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Password tidak cocok';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    
    if (!validateEmail()) return;
    
    setLoading(true);
    try {
      const result = await forgotPassword(formData.email);
      
      addNotification({
        type: 'success',
        message: result.message || 'Instruksi reset password telah dikirim ke email Anda'
      });
      
      // If in development mode and token is returned, show it
      if (result.reset_token) {
        addNotification({
          type: 'info',
          message: `Token reset (development): ${result.reset_token}`,
          duration: 10000
        });
        setFormData(prev => ({ ...prev, resetToken: result.reset_token }));
      }
      
      setStep(2);
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Gagal mengirim permintaan reset password'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyToken = async (e) => {
    e.preventDefault();
    
    if (!validateToken()) return;
    
    setLoading(true);
    try {
      const result = await verifyResetToken(formData.resetToken);
      
      if (result.status === 'success') {
        setVerifiedUser(result.user);
        setStep(3);
        
        addNotification({
          type: 'success',
          message: 'Token valid. Silakan buat password baru.'
        });
      }
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Token tidak valid'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!validatePassword()) return;
    
    setLoading(true);
    try {
      const result = await resetPassword(
        formData.resetToken,
        formData.newPassword,
        formData.confirmPassword
      );
      
      addNotification({
        type: 'success',
        message: result.message || 'Password berhasil direset. Anda akan diarahkan ke dashboard.'
      });
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      addNotification({
        type: 'error',
        message: error.message || 'Gagal mereset password'
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <>
      <Alert variant="info" className="mb-4">
        <i className="fas fa-info-circle me-2"></i>
        Masukkan email terdaftar Anda. Kami akan mengirim instruksi reset password.
      </Alert>
      
      <Form onSubmit={handleRequestReset}>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            isInvalid={!!errors.email}
            placeholder="nama@contoh.com"
            disabled={loading}
          />
          <Form.Control.Feedback type="invalid">
            {errors.email}
          </Form.Control.Feedback>
        </Form.Group>
        
        <div className="d-grid gap-2">
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Mengirim...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane me-2"></i>
                Kirim Instruksi Reset
              </>
            )}
          </Button>
          
          <Button variant="link" onClick={() => navigate('/auth')}>
            <i className="fas fa-arrow-left me-2"></i>
            Kembali ke Login
          </Button>
        </div>
      </Form>
    </>
  );

  const renderStep2 = () => (
    <>
      <Alert variant="warning" className="mb-4">
        <i className="fas fa-key me-2"></i>
        Masukkan token reset yang dikirim ke email Anda.
      </Alert>
      
      <Form onSubmit={handleVerifyToken}>
        <Form.Group className="mb-3">
          <Form.Label>Token Reset Password</Form.Label>
          <Form.Control
            type="text"
            value={formData.resetToken}
            onChange={(e) => setFormData(prev => ({ ...prev, resetToken: e.target.value }))}
            isInvalid={!!errors.resetToken}
            placeholder="Masukkan token reset"
            disabled={loading}
          />
          <Form.Control.Feedback type="invalid">
            {errors.resetToken}
          </Form.Control.Feedback>
          <Form.Text className="text-muted">
            Token dikirim ke: <strong>{formData.email}</strong>
          </Form.Text>
        </Form.Group>
        
        <div className="d-grid gap-2">
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Memverifikasi...
              </>
            ) : (
              <>
                <i className="fas fa-check me-2"></i>
                Verifikasi Token
              </>
            )}
          </Button>
          
          <Button variant="secondary" onClick={() => setStep(1)} disabled={loading}>
            <i className="fas fa-arrow-left me-2"></i>
            Kembali
          </Button>
        </div>
      </Form>
    </>
  );

  const renderStep3 = () => (
    <>
      <Alert variant="success" className="mb-4">
        <i className="fas fa-user-check me-2"></i>
        Token valid! Silakan buat password baru untuk akun: <strong>{verifiedUser?.email}</strong>
      </Alert>
      
      <Form onSubmit={handleResetPassword}>
        <Form.Group className="mb-3">
          <Form.Label>Password Baru</Form.Label>
          <Form.Control
            type="password"
            value={formData.newPassword}
            onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
            isInvalid={!!errors.newPassword}
            placeholder="Minimal 6 karakter"
            disabled={loading}
          />
          <Form.Control.Feedback type="invalid">
            {errors.newPassword}
          </Form.Control.Feedback>
        </Form.Group>
        
        <Form.Group className="mb-3">
          <Form.Label>Konfirmasi Password Baru</Form.Label>
          <Form.Control
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
            isInvalid={!!errors.confirmPassword}
            placeholder="Ulangi password baru"
            disabled={loading}
          />
          <Form.Control.Feedback type="invalid">
            {errors.confirmPassword}
          </Form.Control.Feedback>
        </Form.Group>
        
        <div className="d-grid gap-2">
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Menyimpan...
              </>
            ) : (
              <>
                <i className="fas fa-save me-2"></i>
                Simpan Password Baru
              </>
            )}
          </Button>
          
          <Button variant="secondary" onClick={() => setStep(2)} disabled={loading}>
            <i className="fas fa-arrow-left me-2"></i>
            Kembali
          </Button>
        </div>
      </Form>
    </>
  );

  return (
    <Container className="py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <Card className="border-0 shadow">
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <div className="mb-3">
                  <i className="fas fa-key fa-3x text-primary"></i>
                </div>
                <h3 className="fw-bold mb-1">Reset Password</h3>
                <p className="text-muted">
                  {step === 1 && 'Masukkan email untuk memulai reset password'}
                  {step === 2 && 'Masukkan token reset yang dikirim ke email Anda'}
                  {step === 3 && 'Buat password baru untuk akun Anda'}
                </p>
              </div>
              
              {/* Progress Steps */}
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  {[1, 2, 3].map((stepNum) => (
                    <React.Fragment key={stepNum}>
                      <div className={`rounded-circle d-flex align-items-center justify-content-center ${step >= stepNum ? 'bg-primary text-white' : 'bg-light text-muted'}`} style={{ width: '40px', height: '40px' }}>
                        {stepNum}
                      </div>
                      {stepNum < 3 && (
                        <div className={`flex-grow-1 mx-2 ${step > stepNum ? 'bg-primary' : 'bg-light'}`} style={{ height: '2px' }}></div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <div className="d-flex justify-content-between mt-2 small">
                  <span>Request</span>
                  <span>Verify</span>
                  <span>Reset</span>
                </div>
              </div>
              
              {/* Form Steps */}
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
            </Card.Body>
          </Card>
          
          <div className="text-center mt-3">
            <p className="text-muted">
              Ingat password? <Link to="/auth">Login sekarang</Link>
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default ForgotPasswordPage;