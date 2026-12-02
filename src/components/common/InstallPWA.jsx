// src/components/common/InstallPWA.jsx
import React, { useState, useEffect } from 'react';
import { Button, Modal, Alert } from 'react-bootstrap';

const InstallPWA = () => {
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    // Cek jika app sudah diinstall
    const isAppInstalled = window.matchMedia('(display-mode: standalone)').matches || 
                          window.navigator.standalone ||
                          document.referrer.includes('android-app://');

    if (isAppInstalled) return;

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('PWA installed');
    }
    
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    // Simpan preference di localStorage
    localStorage.setItem('pwaPromptDismissed', 'true');
  };

  if (!showInstallPrompt) return null;

  return (
    <Modal show={true} onHide={handleDismiss} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-download me-2 text-primary"></i>
          Install SPSE Scraper
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Alert variant="info">
          <i className="fas fa-info-circle me-2"></i>
          Install aplikasi untuk pengalaman yang lebih baik!
        </Alert>
        <ul>
          <li>✓ Akses offline</li>
          <li>✓ Load lebih cepat</li>
          <li>✓ Notifikasi desktop</li>
          <li>✓ Icon di desktop/mobile</li>
        </ul>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleDismiss}>
          Nanti Saja
        </Button>
        <Button variant="primary" onClick={handleInstall}>
          <i className="fas fa-download me-1"></i>
          Install Sekarang
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default InstallPWA;