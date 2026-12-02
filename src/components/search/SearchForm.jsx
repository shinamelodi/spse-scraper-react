// src/components/search/SearchForm.jsx
import React, { useState } from 'react';
import { Form, Button, Row, Col, InputGroup, Dropdown } from 'react-bootstrap';
import { useSearch } from '../../contexts/SearchContext';

const SearchForm = ({ searchType, onSearch, disabled = false }) => {
  const { filters, updateFilters } = useSearch();
  const [keyword, setKeyword] = useState('');
  
  // Tahun options
  const tahunOptions = ['2026', '2025', '2024', '2023'];
  
  // Mode/Kategori pencarian
  const searchModes = [
    { value: 'nasional', label: '🌏 Nasional (Semua LPSE)', icon: 'fas fa-globe' },
    { value: 'kementerian', label: '🏛️ Kementerian', icon: 'fas fa-landmark' },
    { value: 'provinsi_jawa', label: '🗺️ Provinsi Jawa', icon: 'fas fa-map' },
    { value: 'pu', label: '🚧 Kementerian PU', icon: 'fas fa-road' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      const searchParams = {
        keyword,
        tahun: filters.tahun || '2026',
        limit: filters.limit || 10,
        mode: filters.mode || 'nasional' // Default ke nasional
      };
      
      if (searchType === 'vendor') {
        searchParams.vendor = keyword;
      }
      
      onSearch(searchParams);
    }
  };

  const handleQuickSearch = (quickKeyword) => {
    setKeyword(quickKeyword);
    // Auto search after 100ms
    setTimeout(() => {
      const searchParams = {
        keyword: quickKeyword,
        tahun: filters.tahun || '2026',
        limit: filters.limit || 10,
        mode: filters.mode || 'nasional'
      };
      
      if (searchType === 'vendor') {
        searchParams.vendor = quickKeyword;
      }
      
      onSearch(searchParams);
    }, 100);
  };

  const handleTahunChange = (e) => {
    const selectedTahun = e.target.value;
    if (updateFilters && typeof updateFilters === 'function') {
      updateFilters({ tahun: selectedTahun });
    }
  };

  const handleModeChange = (mode) => {
    if (updateFilters && typeof updateFilters === 'function') {
      updateFilters({ mode });
    }
    
    // Auto search jika ada keyword
    if (keyword.trim()) {
      const searchParams = {
        keyword,
        tahun: filters.tahun || '2026',
        limit: filters.limit || 10,
        mode
      };
      
      if (searchType === 'vendor') {
        searchParams.vendor = keyword;
      }
      
      setTimeout(() => onSearch(searchParams), 300);
    }
  };

  const getModeLabel = (modeValue) => {
    const mode = searchModes.find(m => m.value === modeValue);
    return mode ? mode.label : 'Pilih Scope';
  };

  return (
    <div className="mb-4">
      <Form onSubmit={handleSubmit}>
        <Row className="g-3 align-items-end">
          <Col md={5}>
            <Form.Group>
              <Form.Label className="fw-bold">
                <i className="fas fa-search me-2"></i>
                {searchType === 'vendor' ? 'Nama Vendor' : 'Kata Kunci Paket'}
              </Form.Label>
              <Form.Control
                type="text"
                placeholder={searchType === 'vendor' ? 
                  'Contoh: Adhi Karya, Wijaya Karya, Pembangunan Perumahan' : 
                  'Contoh: Jalan, Jembatan, Gedung, Konsultan'}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                disabled={disabled}
                required
              />
            </Form.Group>
          </Col>
          
          <Col md={3}>
            <Form.Group>
              <Form.Label className="fw-bold">
                <i className="fas fa-calendar-alt me-2"></i>
                Tahun
              </Form.Label>
              <Form.Select
                value={filters.tahun || '2026'}
                onChange={handleTahunChange}
                disabled={disabled}
              >
                {tahunOptions.map((tahun) => (
                  <option key={tahun} value={tahun}>
                    {tahun} {tahun === '2026' && '🎉'}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
          
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-bold">
                <i className="fas fa-filter me-2"></i>
                Scope Pencarian
              </Form.Label>
              <InputGroup>
                <Button
                  variant="outline-primary"
                  className="w-100 text-start"
                  onClick={() => document.getElementById('mode-dropdown').click()}
                  disabled={disabled}
                >
                  <i className={`fas fa-${searchModes.find(m => m.value === filters.mode)?.icon?.replace('fas fa-', '') || 'filter'} me-2`}></i>
                  {getModeLabel(filters.mode)}
                </Button>
                <Dropdown align="end">
                  <Dropdown.Toggle 
                    variant="outline-primary" 
                    id="mode-dropdown"
                    split
                    style={{ display: 'none' }}
                  />
                  <Dropdown.Menu className="w-100">
                    {searchModes.map((mode) => (
                      <Dropdown.Item 
                        key={mode.value}
                        onClick={() => handleModeChange(mode.value)}
                        active={filters.mode === mode.value}
                      >
                        <i className={`${mode.icon} me-2`}></i>
                        {mode.label}
                      </Dropdown.Item>
                    ))}
                  </Dropdown.Menu>
                </Dropdown>
              </InputGroup>
            </Form.Group>
          </Col>
        </Row>
        
        <Row className="mt-3">
          <Col md={12}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <Form.Group className="mb-0">
                  <Form.Label className="me-3">
                    <i className="fas fa-sliders me-2"></i>
                    Jumlah Hasil:
                  </Form.Label>
                  <div className="d-inline-flex align-items-center">
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => updateFilters({ limit: Math.max(5, (filters.limit || 10) - 5) })}
                      disabled={(filters.limit || 10) <= 5 || disabled}
                    >
                      <i className="fas fa-minus"></i>
                    </Button>
                    <span className="mx-3 fw-bold">{filters.limit || 10}</span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => updateFilters({ limit: (filters.limit || 10) + 5 })}
                      disabled={(filters.limit || 10) >= 50 || disabled}
                    >
                      <i className="fas fa-plus"></i>
                    </Button>
                  </div>
                </Form.Group>
              </div>
              
              <div className="d-flex gap-2">
                <Button 
                  variant="outline-secondary" 
                  onClick={() => {
                    setKeyword('');
                    updateFilters({
                      tahun: '2026',
                      limit: 10,
                      mode: 'nasional'
                    });
                  }}
                  disabled={disabled}
                >
                  <i className="fas fa-redo me-2"></i>
                  Reset
                </Button>
                
                <Button 
                  variant={searchType === 'vendor' ? 'primary' : 'success'} 
                  type="submit"
                  disabled={disabled || !keyword.trim()}
                >
                  {disabled ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Mencari...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-search me-2"></i>
                      Cari {searchType === 'vendor' ? 'Vendor' : 'Paket'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Form>

      {/* Quick Mode Buttons */}
      <div className="mt-4 pt-3 border-top">
        <Form.Label className="fw-bold mb-3">
          <i className="fas fa-bolt me-2"></i>
          Scope Pencarian Cepat:
        </Form.Label>
        <div className="d-flex flex-wrap gap-2">
          {searchModes.map((mode) => (
            <Button
              key={mode.value}
              variant={filters.mode === mode.value ? 'primary' : 'outline-primary'}
              size="sm"
              onClick={() => handleModeChange(mode.value)}
              disabled={disabled}
            >
              <i className={`${mode.icon} me-1`}></i>
              {mode.label.split(' ')[0]}
            </Button>
          ))}
        </div>
      </div>

      {/* Quick Search Suggestions */}
      <div className="mt-3">
        <small className="text-muted mb-2 d-block">
          <i className="fas fa-search me-1"></i>
          Contoh kata kunci cepat:
        </small>
        <div className="d-flex flex-wrap gap-2">
          {(searchType === 'vendor' ? 
            ['Adhi Karya', 'Wijaya Karya', 'Pembangunan Perumahan', 'Rafindo'] : 
            ['Jalan', 'Jembatan', 'Gedung', 'Konsultan']).map((item, index) => (
            <Button
              key={index}
              variant="outline-secondary"
              size="sm"
              onClick={() => handleQuickSearch(item)}
              disabled={disabled}
            >
              <i className="fas fa-search me-1"></i>
              {item}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchForm;