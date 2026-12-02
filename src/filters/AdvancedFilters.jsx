import React, { useState } from 'react';
import { Card, Form, Row, Col, Button, Accordion, Badge } from 'react-bootstrap';
import { useApi } from '../contexts/ApiContext';

const AdvancedFilters = ({ onFilterChange, initialFilters = {} }) => {
  const { filters } = useApi();
  
  const [filterValues, setFilterValues] = useState({
    // Nilai
    minValue: initialFilters.minValue || '',
    maxValue: initialFilters.maxValue || '',
    valueRange: initialFilters.valueRange || 'all',
    
    // Tanggal
    startDate: initialFilters.startDate || '',
    endDate: initialFilters.endDate || '',
    dateRange: initialFilters.dateRange || 'all',
    
    // Kategori
    categories: initialFilters.categories || [],
    metodePengadaan: initialFilters.metodePengadaan || [],
    
    // Lokasi
    provinces: initialFilters.provinces || [],
    cities: initialFilters.cities || [],
    
    // Status
    statusTender: initialFilters.statusTender || 'all',
    confidenceLevel: initialFilters.confidenceLevel || 'all',
    
    // LPSE Spesifik
    selectedLPSE: initialFilters.selectedLPSE || [],
    lpseKategori: initialFilters.lpseKategori || 'all',
    
    // Sort
    sortBy: initialFilters.sortBy || 'date',
    sortOrder: initialFilters.sortOrder || 'desc'
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFilterValues(prev => ({
        ...prev,
        [name]: checked
          ? [...prev[name], value]
          : prev[name].filter(item => item !== value)
      }));
    } else {
      setFilterValues(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleRangeChange = (e) => {
    const { name, value } = e.target;
    
    // Format nilai jika perlu
    let formattedValue = value;
    if (name.includes('Value') && value) {
      // Format currency
      formattedValue = value.replace(/\D/g, '');
      if (formattedValue) {
        formattedValue = `Rp ${parseInt(formattedValue).toLocaleString('id-ID')}`;
      }
    }
    
    setFilterValues(prev => ({
      ...prev,
      [name]: formattedValue
    }));
  };

  const handleApplyFilters = () => {
    onFilterChange(filterValues);
  };

  const handleResetFilters = () => {
    const resetValues = {
      minValue: '',
      maxValue: '',
      valueRange: 'all',
      startDate: '',
      endDate: '',
      dateRange: 'all',
      categories: [],
      metodePengadaan: [],
      provinces: [],
      cities: [],
      statusTender: 'all',
      confidenceLevel: 'all',
      selectedLPSE: [],
      lpseKategori: 'all',
      sortBy: 'date',
      sortOrder: 'desc'
    };
    
    setFilterValues(resetValues);
    onFilterChange(resetValues);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    
    if (filterValues.minValue || filterValues.maxValue) count++;
    if (filterValues.startDate || filterValues.endDate) count++;
    if (filterValues.categories.length > 0) count++;
    if (filterValues.metodePengadaan.length > 0) count++;
    if (filterValues.provinces.length > 0) count++;
    if (filterValues.selectedLPSE.length > 0) count++;
    if (filterValues.statusTender !== 'all') count++;
    if (filterValues.confidenceLevel !== 'all') count++;
    
    return count;
  };

  const metodePengadaanOptions = [
    'Pascakualifikasi Satu File',
    'Prakualifikasi Dua File',
    'e-Purchasing',
    'Penunjukan Langsung',
    'Seleksi Umum',
    'Pengadaan Langsung'
  ];

  const statusTenderOptions = [
    { value: 'all', label: 'Semua Status' },
    { value: 'pengumuman', label: 'Pengumuman' },
    { value: 'pendaftaran', label: 'Pendaftaran' },
    { value: 'pelelangan', label: 'Pelelangan' },
    { value: 'pemenang', label: 'Penetapan Pemenang' },
    { value: 'selesai', label: 'Selesai' }
  ];

  const confidenceOptions = [
    { value: 'all', label: 'Semua' },
    { value: 'high', label: 'Tinggi (Verified)' },
    { value: 'medium', label: 'Sedang' },
    { value: 'low', label: 'Rendah (Demo)' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Tanggal' },
    { value: 'value', label: 'Nilai' },
    { value: 'lpse', label: 'LPSE' },
    { value: 'relevance', label: 'Relevansi' }
  ];

  return (
    <Card className="shadow-sm mb-4">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <Card.Title className="mb-0">
            <i className="fas fa-filter me-2"></i>
            Advanced Filters
            {getActiveFilterCount() > 0 && (
              <Badge bg="primary" className="ms-2">
                {getActiveFilterCount()} aktif
              </Badge>
            )}
          </Card.Title>
          <Button
            variant="link"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-decoration-none"
          >
            {showAdvanced ? (
              <>
                <i className="fas fa-chevron-up me-1"></i>
                Sembunyikan
              </>
            ) : (
              <>
                <i className="fas fa-chevron-down me-1"></i>
                Tampilkan Lengkap
              </>
            )}
          </Button>
        </div>

        {/* Basic Filters (Always visible) */}
        <Row className="g-3 mb-3">
          <Col md={3}>
            <Form.Group>
              <Form.Label>Rentang Nilai</Form.Label>
              <div className="d-flex gap-2">
                <Form.Control
                  type="text"
                  placeholder="Min"
                  name="minValue"
                  value={filterValues.minValue}
                  onChange={handleRangeChange}
                />
                <Form.Control
                  type="text"
                  placeholder="Max"
                  name="maxValue"
                  value={filterValues.maxValue}
                  onChange={handleRangeChange}
                />
              </div>
            </Form.Group>
          </Col>
          
          <Col md={3}>
            <Form.Group>
              <Form.Label>Rentang Tanggal</Form.Label>
              <div className="d-flex gap-2">
                <Form.Control
                  type="date"
                  name="startDate"
                  value={filterValues.startDate}
                  onChange={handleInputChange}
                />
                <Form.Control
                  type="date"
                  name="endDate"
                  value={filterValues.endDate}
                  onChange={handleInputChange}
                />
              </div>
            </Form.Group>
          </Col>
          
          <Col md={3}>
            <Form.Group>
              <Form.Label>Status Tender</Form.Label>
              <Form.Select
                name="statusTender"
                value={filterValues.statusTender}
                onChange={handleInputChange}
              >
                {statusTenderOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          
          <Col md={3}>
            <Form.Group>
              <Form.Label>Urutkan Berdasarkan</Form.Label>
              <div className="d-flex gap-2">
                <Form.Select
                  name="sortBy"
                  value={filterValues.sortBy}
                  onChange={handleInputChange}
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
                <Form.Select
                  name="sortOrder"
                  value={filterValues.sortOrder}
                  onChange={handleInputChange}
                  style={{ width: '100px' }}
                >
                  <option value="desc">⬇ Desc</option>
                  <option value="asc">⬆ Asc</option>
                </Form.Select>
              </div>
            </Form.Group>
          </Col>
        </Row>

        {/* Advanced Filters (Collapsible) */}
        {showAdvanced && (
          <Accordion defaultActiveKey="0" className="mt-3">
            {/* Kategori & Metode */}
            <Accordion.Item eventKey="0">
              <Accordion.Header>
                <i className="fas fa-tags me-2"></i>
                Kategori & Metode Pengadaan
              </Accordion.Header>
              <Accordion.Body>
                <Row>
                  <Col md={6}>
                    <Form.Label className="fw-bold mb-2">Kategori</Form.Label>
                    <div className="d-flex flex-wrap gap-2">
                      {filters.kategori?.map((kategori, index) => (
                        <Form.Check
                          key={index}
                          type="checkbox"
                          id={`kategori-${index}`}
                          label={kategori}
                          value={kategori}
                          checked={filterValues.categories.includes(kategori)}
                          onChange={handleInputChange}
                          name="categories"
                        />
                      ))}
                    </div>
                  </Col>
                  <Col md={6}>
                    <Form.Label className="fw-bold mb-2">Metode Pengadaan</Form.Label>
                    <div className="d-flex flex-wrap gap-2">
                      {metodePengadaanOptions.map((metode, index) => (
                        <Form.Check
                          key={index}
                          type="checkbox"
                          id={`metode-${index}`}
                          label={metode}
                          value={metode}
                          checked={filterValues.metodePengadaan.includes(metode)}
                          onChange={handleInputChange}
                          name="metodePengadaan"
                        />
                      ))}
                    </div>
                  </Col>
                </Row>
              </Accordion.Body>
            </Accordion.Item>

            {/* Lokasi */}
            <Accordion.Item eventKey="1">
              <Accordion.Header>
                <i className="fas fa-map-marker-alt me-2"></i>
                Lokasi
              </Accordion.Header>
              <Accordion.Body>
                <Row>
                  <Col md={6}>
                    <Form.Label className="fw-bold mb-2">Provinsi</Form.Label>
                    <div className="d-flex flex-wrap gap-2">
                      {filters.provinsi?.map((provinsi, index) => (
                        <Form.Check
                          key={index}
                          type="checkbox"
                          id={`provinsi-${index}`}
                          label={provinsi}
                          value={provinsi}
                          checked={filterValues.provinces.includes(provinsi)}
                          onChange={handleInputChange}
                          name="provinces"
                        />
                      ))}
                    </div>
                  </Col>
                </Row>
              </Accordion.Body>
            </Accordion.Item>

            {/* LPSE Spesifik */}
            <Accordion.Item eventKey="2">
              <Accordion.Header>
                <i className="fas fa-university me-2"></i>
                LPSE Spesifik
              </Accordion.Header>
              <Accordion.Body>
                <Row>
                  <Col md={6}>
                    <Form.Label className="fw-bold mb-2">Pilih LPSE</Form.Label>
                    <div className="d-flex flex-wrap gap-2">
                      {filters.lpse_list?.map((lpse, index) => (
                        <Form.Check
                          key={index}
                          type="checkbox"
                          id={`lpse-${lpse.kode}`}
                          label={lpse.nama}
                          value={lpse.kode}
                          checked={filterValues.selectedLPSE.includes(lpse.kode)}
                          onChange={handleInputChange}
                          name="selectedLPSE"
                        />
                      ))}
                    </div>
                  </Col>
                  <Col md={6}>
                    <Form.Label className="fw-bold mb-2">Kategori LPSE</Form.Label>
                    <Form.Select
                      name="lpseKategori"
                      value={filterValues.lpseKategori}
                      onChange={handleInputChange}
                    >
                      <option value="all">Semua Kategori</option>
                      <option value="kementerian">Kementerian</option>
                      <option value="pemerintah_provinsi">Pemerintah Provinsi</option>
                      <option value="nasional">Nasional</option>
                    </Form.Select>
                    
                    <Form.Label className="fw-bold mt-3 mb-2">Confidence Level</Form.Label>
                    <Form.Select
                      name="confidenceLevel"
                      value={filterValues.confidenceLevel}
                      onChange={handleInputChange}
                    >
                      {confidenceOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                </Row>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        )}

        {/* Action Buttons */}
        <div className="d-flex justify-content-between mt-4">
          <Button
            variant="outline-secondary"
            onClick={handleResetFilters}
            disabled={getActiveFilterCount() === 0}
          >
            <i className="fas fa-eraser me-1"></i>
            Reset Semua Filter
          </Button>
          
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <i className="fas fa-cog me-1"></i>
              {showAdvanced ? 'Sederhanakan' : 'Filter Lanjutan'}
            </Button>
            
            <Button
              variant="primary"
              onClick={handleApplyFilters}
              disabled={getActiveFilterCount() === 0}
            >
              <i className="fas fa-check me-1"></i>
              Terapkan Filter ({getActiveFilterCount()})
            </Button>
          </div>
        </div>

        {/* Active Filters Badges */}
        {getActiveFilterCount() > 0 && (
          <div className="mt-3 pt-3 border-top">
            <h6 className="mb-2">
              <i className="fas fa-check-circle me-2 text-success"></i>
              Filter Aktif:
            </h6>
            <div className="d-flex flex-wrap gap-2">
              {filterValues.minValue && (
                <Badge bg="info" className="d-flex align-items-center">
                  Min: {filterValues.minValue}
                  <button
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '10px' }}
                    onClick={() => setFilterValues(prev => ({ ...prev, minValue: '' }))}
                  ></button>
                </Badge>
              )}
              
              {filterValues.maxValue && (
                <Badge bg="info" className="d-flex align-items-center">
                  Max: {filterValues.maxValue}
                  <button
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '10px' }}
                    onClick={() => setFilterValues(prev => ({ ...prev, maxValue: '' }))}
                  ></button>
                </Badge>
              )}
              
              {filterValues.categories.map((cat, idx) => (
                <Badge key={idx} bg="success" className="d-flex align-items-center">
                  {cat}
                  <button
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '10px' }}
                    onClick={() => setFilterValues(prev => ({
                      ...prev,
                      categories: prev.categories.filter(c => c !== cat)
                    }))}
                  ></button>
                </Badge>
              ))}
              
              {filterValues.statusTender !== 'all' && (
                <Badge bg="warning" className="d-flex align-items-center">
                  Status: {statusTenderOptions.find(s => s.value === filterValues.statusTender)?.label}
                  <button
                    className="btn-close btn-close-white ms-2"
                    style={{ fontSize: '10px' }}
                    onClick={() => setFilterValues(prev => ({ ...prev, statusTender: 'all' }))}
                  ></button>
                </Badge>
              )}
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default AdvancedFilters;