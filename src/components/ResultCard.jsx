import React from 'react';
import { Card, Row, Col, Badge, Button } from 'react-bootstrap';

const ResultCard = ({ result, index, searchType, vendorName }) => {
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // Show toast notification
    alert(`Kode tender berhasil disalin: ${text}`);
  };

  return (
    <Card className={`result-card confidence-${result.confidence || 'high'} mb-3`}>
      <Card.Body>
        <Row>
          <Col md={9}>
            <div className="d-flex align-items-center mb-3">
              <Badge bg="secondary" className="fs-6 px-3 py-2 me-3">#{result.no || index + 1}</Badge>
              
              <span className="lpse-badge me-2">
                <i className="fas fa-university me-1"></i>
                {(result.lpse_kode || 'pupr').toUpperCase()}
              </span>
              
              {result.terverifikasi && (
                <span className="verified-badge me-2">
                  <i className="fas fa-check-circle me-1"></i>Terverifikasi
                </span>
              )}
              
              {searchType === 'nasional' && (
                <span className="nasional-badge me-2">
                  <i className="fas fa-globe-asia me-1"></i>Nasional
                </span>
              )}
              
              {result.kategori && (
                <Badge bg="secondary">
                  <i className="fas fa-tag me-1"></i>{result.kategori}
                </Badge>
              )}
            </div>
            
            <h5 className="mb-3">
              <i className="fas fa-medal text-success me-2"></i>
              {result.nama_paket}
            </h5>
            
            <Row className="g-3 mb-3">
              <Col md={6}>
                <div className="d-flex align-items-center mb-2">
                  <i className="fas fa-trophy me-2 text-purple"></i>
                  <div>
                    <small className="text-muted d-block">Vendor Terkait</small>
                    <strong className="d-block">{result.nama_pemenang || vendorName}</strong>
                  </div>
                </div>
              </Col>
              <Col md={6}>
                <div className="d-flex align-items-center mb-2">
                  <i className="fas fa-money-bill-wave me-2 text-success"></i>
                  <div>
                    <small className="text-muted d-block">Nilai Kontrak</small>
                    <strong className="d-block">{result.nilai_kontrak || 'Tidak tersedia'}</strong>
                  </div>
                </div>
              </Col>
            </Row>
            
            <Row className="g-3">
              <Col md={4}>
                <div className="d-flex align-items-center">
                  <i className="fas fa-barcode me-2 text-muted"></i>
                  <div>
                    <small className="text-muted d-block">Kode Tender</small>
                    <code className="fw-bold text-dark">{result.kode_tender}</code>
                  </div>
                </div>
              </Col>
              <Col md={4}>
                <div className="d-flex align-items-center">
                  <i className="fas fa-calendar me-2 text-muted"></i>
                  <div>
                    <small className="text-muted d-block">Tanggal</small>
                    <strong className="d-block">
                      {result.tanggal || result.tanggal_pengumuman || 'Tidak tersedia'}
                    </strong>
                  </div>
                </div>
              </Col>
              <Col md={4}>
                <div className="d-flex align-items-center">
                  <i className="fas fa-university me-2 text-muted"></i>
                  <div>
                    <small className="text-muted d-block">
                      {result.lpse_kode && searchType === 'nasional' ? 'LPSE' : 'Satuan Kerja'}
                    </small>
                    <strong className="d-block">
                      {result.lpse_kode && searchType === 'nasional' 
                        ? (result.lpse_nama || (result.lpse_kode || '').toUpperCase())
                        : (result.satuan_kerja || result.satker || 'Tidak diketahui')}
                    </strong>
                  </div>
                </div>
              </Col>
            </Row>
            
            {result.verifikasi_status && (
              <div className="alert alert-success mt-3 mb-0 py-2">
                <i className="fas fa-check-circle me-2"></i>
                <small>{result.verifikasi_status}</small>
              </div>
            )}
          </Col>
          
          <Col md={3} className="border-start">
            <div className="text-center h-100 d-flex flex-column justify-content-between">
              <div>
                {result.nilai_kontrak && (
                  <div className="nilai-badge mb-3">
                    <i className="fas fa-money-bill-wave me-1"></i>
                    {result.nilai_kontrak}
                  </div>
                )}
                
                <div className="small text-muted mb-3">
                  <i className="fas fa-calendar me-1"></i>
                  Tahun: <strong>{result.tahun}</strong>
                </div>
                
                {result.lpse_provinsi && searchType === 'nasional' && (
                  <div className="small text-muted mb-3">
                    <i className="fas fa-map-marker-alt me-1"></i>
                    Provinsi: <strong>{result.lpse_provinsi}</strong>
                  </div>
                )}
              </div>
              
              {/* Action Buttons */}
              <div className="d-grid gap-2">
                {result.url_pemenang && (
                  <a 
                    href={result.url_pemenang}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-success btn-sm"
                  >
                    <i className="fas fa-external-link-alt me-1"></i>
                    Cek Pemenang
                  </a>
                )}
                
                {result.url_detail && (
                  <a 
                    href={result.url_detail}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-primary btn-sm"
                  >
                    <i className="fas fa-info-circle me-1"></i>
                    Detail Tender
                  </a>
                )}
                
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => copyToClipboard(result.kode_tender)}
                >
                  <i className="fas fa-copy me-1"></i>
                  Salin Kode
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};

export default ResultCard;