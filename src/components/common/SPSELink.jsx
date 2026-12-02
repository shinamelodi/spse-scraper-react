// src/components/common/SPSELink.jsx
import React from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNotification } from '../../contexts/NotificationContext';

const SPSELink = ({ 
  url, 
  children, 
  variant = 'outline-primary', 
  size = 'sm',
  title = 'Buka di SPSE',
  kodeTender = '',
  lpseName = '',
  className = ''
}) => {
  const { addNotification } = useNotification();
  
  const handleClick = (e) => {
    e.preventDefault();
    
    if (!url || url === '#') {
      addNotification({
        type: 'warning',
        message: 'URL tidak tersedia'
      });
      return;
    }
    
    // Validasi URL SPSE
    if (!url.startsWith('https://spse.inaproc.id/')) {
      addNotification({
        type: 'error',
        message: 'URL SPSE tidak valid'
      });
      return;
    }
    
    try {
      // Method 1: Gunakan proxy endpoint dari backend
      // const proxyUrl = `http://localhost:5000/api/proxy/open?url=${encodeURIComponent(url)}`;
      // window.open(proxyUrl, '_blank', 'noopener,noreferrer');
      
      // Method 2: Buka dengan teknik iframe untuk set referrer
      openSPSEWithReferrer(url);
      
      // Track analytics jika ada
      if (window.analytics && typeof window.analytics.track === 'function') {
        window.analytics.track('spse_link_clicked', {
          url,
          kode_tender: kodeTender,
          lpse: lpseName,
          timestamp: new Date().toISOString()
        });
      }
      
    } catch (error) {
      console.error('Error opening SPSE link:', error);
      addNotification({
        type: 'error',
        message: 'Gagal membuka halaman SPSE. Coba buka manual di tab baru.'
      });
      
      // Fallback: buka langsung
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };
  
  // Fungsi untuk membuka SPSE dengan referrer yang benar
  const openSPSEWithReferrer = (spseUrl) => {
    // Ekstrak base URL dari LPSE
    const urlParts = spseUrl.split('/');
    const baseUrl = `${urlParts[0]}//${urlParts[2]}`;
    const lpseCode = urlParts[3];
    
    // Buat iframe untuk set referrer
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts allow-same-origin allow-popups allow-forms';
    
    // HTML yang akan di-load di iframe
    const iframeHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Redirecting to SPSE...</title>
        <script>
          // Set cookie dummy untuk session
          document.cookie = "SPSE_SESSION=dummy_session_${Date.now()}; path=/; domain=.inaproc.id; SameSite=None; Secure";
          
          // Set referrer
          Object.defineProperty(document, 'referrer', {
            get: function() {
              return "${baseUrl}/${lpseCode}/lelang";
            }
          });
          
          // Redirect setelah delay kecil
          setTimeout(function() {
            window.location.href = "${spseUrl}";
          }, 100);
        </script>
        <style>
          body {
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background: #f8f9fa;
            font-family: Arial, sans-serif;
          }
          .loading {
            text-align: center;
          }
          .spinner {
            border: 4px solid rgba(0,123,255,0.3);
            border-radius: 50%;
            border-top-color: #007bff;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        </style>
      </head>
      <body>
        <div class="loading">
          <div class="spinner"></div>
          <p>Membuka SPSE...</p>
          <p><small>${lpseName || 'LPSE'}</small></p>
        </div>
      </body>
      </html>
    `;
    
    // Tambahkan iframe ke document
    document.body.appendChild(iframe);
    
    // Write content ke iframe
    iframe.contentWindow.document.open();
    iframe.contentWindow.document.write(iframeHtml);
    iframe.contentWindow.document.close();
    
    // Set timeout untuk remove iframe
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 5000);
  };
  
  // Fallback untuk browser yang tidak support iframe
  const openWithWindow = () => {
    // Buka window baru dengan URL dummy dulu
    const newWindow = window.open('about:blank', '_blank');
    
    if (!newWindow) {
      // Jika popup diblokir, beri instruksi manual
      addNotification({
        type: 'warning',
        message: (
          <div>
            <p>Popup diblokir oleh browser.</p>
            <p>Silakan:</p>
            <ol>
              <li>Buka <a href="https://spse.inaproc.id" target="_blank" rel="noopener noreferrer">https://spse.inaproc.id</a></li>
              <li>Cari LPSE: <strong>{lpseName}</strong></li>
              <li>Masukkan kode tender: <code>{kodeTender}</code></li>
            </ol>
          </div>
        ),
        duration: 10000
      });
      return;
    }
    
    // Set referrer via meta refresh
    const redirectHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Redirecting...</title>
        <meta http-equiv="refresh" content="0; url=${url}">
        <script>
          // Try to set referrer
          try {
            Object.defineProperty(document, 'referrer', {
              get: function() {
                return "${url.split('/').slice(0, 4).join('/')}";
              }
            });
          } catch(e) {}
        </script>
      </head>
      <body>
        <p>Redirecting to SPSE...</p>
        <p>If not redirected, <a href="${url}">click here</a></p>
      </body>
      </html>
    `;
    
    newWindow.document.write(redirectHtml);
    newWindow.document.close();
  };
  
  return (
    <OverlayTrigger
      placement="top"
      overlay={<Tooltip>{title}</Tooltip>}
    >
      <Button
        variant={variant}
        size={size}
        onClick={handleClick}
        className={className}
        title={`${title} - ${kodeTender}`}
      >
        {children}
      </Button>
    </OverlayTrigger>
  );
};

export default SPSELink;