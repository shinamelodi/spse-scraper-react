// src/components/common/PWAInstaller.jsx
import React, { useState, useEffect } from 'react';
import { Button, Modal, Toast } from 'react-bootstrap';
import { FaDownload, FaMobileAlt, FaDesktop, FaInfoCircle } from 'react-icons/fa';
import './PWAInstaller.css';

const PWAInstaller = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [deviceType, setDeviceType] = useState('desktop');

  useEffect(() => {
    // Cek jika sudah diinstall sebagai PWA
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches || 
                    window.navigator.standalone ||
                    document.referrer.includes('android-app://'));

    // Deteksi device type
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    setDeviceType(isMobile ? 'mobile' : 'desktop');

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Tampilkan prompt setelah 5 detik
      setTimeout(() => {
        if (!isStandalone && !localStorage.getItem('pwaPromptDismissed')) {
          setShowPrompt(true);
        }
      }, 5000);
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      console.log('PWA installed successfully');
      setShowPrompt(false);
      localStorage.setItem('pwaInstalled', 'true');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      localStorage.setItem('pwaPromptDismissed', 'true');
    } else {
      console.log('User dismissed the install prompt');
    }
    
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwaPromptDismissed', 'true');
  };

  const InstallationInstructions = () => {
    if (deviceType === 'mobile') {
      return (
        <div className="instructions-mobile">
          <h6><FaMobileAlt /> Install di Mobile:</h6>
          <ol>
            <li>Buka menu browser (⋮ atau ⚙️)</li>
            <li>Pilih "Add to Home Screen" atau "Install App"</li>
            <li>Konfirmasi install</li>
            <li>Aplikasi akan muncul di homescreen</li>
          </ol>
        </div>
      );
    } else {
      return (
        <div className="instructions-desktop">
          <h6><FaDesktop /> Install di Desktop:</h6>
          <ol>
            <li>Klik icon <FaDownload /> di address bar</li>
            <li>Pilih "Install SPSE Scraper"</li>
            <li>Konfirmasi install</li>
            <li>Aplikasi akan terbuka sebagai standalone app</li>
          </ol>
        </div>
      );
    }
  };

  if (isStandalone) return null;

  return (
    <>
      {/* Install Prompt Modal */}
      <Modal show={showPrompt} onHide={handleDismiss} centered className="pwa-modal">
        <Modal.Header closeButton>
          <Modal.Title>
            <FaDownload className="me-2" />
            Install SPSE Scraper App
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="pwa-benefits">
            <h5>Manfaat Install sebagai App:</h5>
            <ul>
              <li>🚀 Akses lebih cepat</li>
              <li>📱 Bekerja offline</li>
              <li>🔔 Notifikasi real-time</li>
              <li>💾 Lebih sedikit data usage</li>
              <li>📊 Fullscreen experience</li>
            </ul>
          </div>
          
          <InstallationInstructions />
          
          <div className="storage-info">
            <FaInfoCircle className="me-2" />
            <small>Ukuran: ~2MB • Support Offline</small>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleDismiss}>
            Nanti Saja
          </Button>
          <Button variant="primary" onClick={handleInstallClick}>
            <FaDownload className="me-2" />
            Install Sekarang
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Install Button di Navbar */}
      {deferredPrompt && !showPrompt && (
        <Button 
          variant="outline-light" 
          size="sm" 
          className="ms-2 install-btn"
          onClick={() => setShowPrompt(true)}
          title="Install App"
        >
          <FaDownload className="me-1" />
          Install
        </Button>
      )}

      {/* Instructions Modal */}
      <Modal show={showInstructions} onHide={() => setShowInstructions(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cara Install PWA</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <InstallationInstructions />
        </Modal.Body>
      </Modal>
    </>
  );
};

export default PWAInstaller;