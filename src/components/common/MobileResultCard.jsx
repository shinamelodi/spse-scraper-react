import React, { useState } from 'react';
import { Card, Badge, Button, Collapse } from 'react-bootstrap';
import { COLOR_MAPPINGS } from '../../utils/constants';

const MobileResultCard = ({ result, index }) => {
  const [showDetails, setShowDetails] = useState(false);
  
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // Toast akan ditangani oleh context
  };
  
  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-start mb-2">
          <Badge bg="secondary" className="fs-6">#{index + 1}</Badge>
          <Badge bg={COLOR_MAPPINGS[result.lpse] || 'primary'}>
            {result.lpse_nama || result.lpse}
          </Badge>
        </div>
        
        {/* Title */}
        <Card.Title className="fs-6 mb-2">
          {result.nama_paket || 'Nama paket tidak tersedia'}
        </Card.Title>
        
        {/* Quick Info */}
        <div className="mb-3">
          <div className="d-flex justify-content-between mb-1">
            <small className="text-muted">Kode:</small>
            <code className="bg-light px-2 rounded">{result.kode_tender || 'N/A'}</code>
          </div>
          <div className="d-flex justify-content-between mb-1">
            <small className="text-muted">Nilai:</small>
            <strong className="text-success">{result.nilai_pagu || result.pagu || 'Tidak tersedia'}</strong>
          </div>
          {result.nama_pemenang && (
            <div className="d-flex justify-content-between">
              <small className="text-muted">Pemenang:</small>
              <strong>{result.nama_pemenang}</strong>
            </div>
          )}
        </div>
        
        {/* Collapsible Details */}
        <Button
          variant="link"
          size="sm"
          className="p-0 text-decoration-none"
          onClick={() => setShowDetails(!showDetails)}
          aria-controls={`details-${result.kode_tender}`}
          aria-expanded={showDetails}
        >
          <small>
            {showDetails ? '▲ Sembunyikan detail' : '▼ Tampilkan detail'}
          </small>
        </Button>
        
        <Collapse in={showDetails}>
          <div id={`details-${result.kode_tender}`} className="mt-3 pt-3 border-top">
            <div className="row g-2">
              <div className="col-6">
                <small className="text-muted d-block">Tahun</small>
                <strong>{result.tahun}</strong>
              </div>
              <div className="col-6">
                <small className="text-muted d-block">Tanggal</small>
                <strong>{result.tanggal || result.tahun}</strong>
              </div>
              <div className="col-6">
                <small className="text-muted d-block">Satuan Kerja</small>
                <strong>{result.satuan_kerja || 'Tidak tersedia'}</strong>
              </div>
              <div className="col-6">
                <small className="text-muted d-block">Status</small>
                <Badge bg={result.confidence === 'high' ? 'success' : 'warning'}>
                  {result.confidence === 'high' ? 'Verified' : 'Demo'}
                </Badge>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="d-flex gap-2 mt-3">
              {result.url_detail && result.url_detail !== '#' && (
                <Button
                  variant="outline-primary"
                  size="sm"
                  href={result.url_detail}
                  target="_blank"
                  className="flex-fill"
                >
                  <i className="fas fa-external-link-alt me-1"></i>
                  Detail
                </Button>
              )}
              
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => copyToClipboard(result.kode_tender)}
                className="flex-fill"
              >
                <i className="fas fa-copy me-1"></i>
                Salin
              </Button>
            </div>
          </div>
        </Collapse>
      </Card.Body>
    </Card>
  );
};

// Mobile table view untuk banyak data
export const MobileTableView = ({ results }) => (
  <div className="d-block d-md-none">
    {results.map((result, index) => (
      <MobileResultCard key={`${result.kode_tender}-${index}`} result={result} index={index} />
    ))}
  </div>
);

export default MobileResultCard;