// src/components/common/LoadingOverlay.jsx
import React from 'react';

const LoadingOverlay = ({ active, progress = 0, message = 'Mencari data...' }) => {
  const loadingMessages = [
    'Menghubungi server SPSE...',
    'Mengambil data dari LPSE...',
    'Memproses hasil pencarian...',
    'Menyusun data...',
    'Hampir selesai...'
  ];

  const getCurrentMessage = () => {
    if (progress < 20) return loadingMessages[0];
    if (progress < 40) return loadingMessages[1];
    if (progress < 60) return loadingMessages[2];
    if (progress < 80) return loadingMessages[3];
    return loadingMessages[4];
  };

  if (!active) return null;

  return (
    <div className={`search-loading-overlay ${active ? 'active' : ''}`}>
      <div className="loading-spinner">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="loading-spinner-dot"></div>
        ))}
      </div>
      
      <div className="loading-text">
        {message || getCurrentMessage()}
        <span className="loading-text-dots"></span>
      </div>
      
      <div className="search-progress-container">
        <div 
          className="search-progress-bar" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      <div className="mt-4 text-muted small">
        <i className="fas fa-info-circle me-2"></i>
        Proses mungkin memakan waktu beberapa detik
      </div>
    </div>
  );
};

export default LoadingOverlay;