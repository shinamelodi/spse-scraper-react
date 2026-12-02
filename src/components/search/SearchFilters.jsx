// src/components/search/SearchFilters.jsx
import React from 'react';
import { Form, Row, Col, Button } from 'react-bootstrap';
import { useSearch } from '../../contexts/SearchContext';

const SearchFilters = () => {
  const { filters, updateFilters, resetFilters } = useSearch();

  const handleFilterChange = (key, value) => {
    if (updateFilters && typeof updateFilters === 'function') {
      updateFilters({ [key]: value });
    }
  };

  const handleReset = () => {
    if (resetFilters && typeof resetFilters === 'function') {
      resetFilters();
    }
  };

  return (
    <div className="search-filters mb-4">
      <Form>
        <Row className="g-3 align-items-center">
          <Col md={3}>
            <Form.Group controlId="filterKategori">
              <Form.Label className="fw-bold">
                <i className="fas fa-tag me-1"></i>
                Kategori
              </Form.Label>
              <Form.Select
                value={filters?.kategori || ''}
                onChange={(e) => handleFilterChange('kategori', e.target.value)}
              >
                <option value="">Semua Kategori</option>
                <option value="kementerian">Kementerian</option>
                <option value="pemerintah_provinsi">Pemerintah Provinsi</option>
                <option value="nasional">Nasional</option>
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group controlId="filterProvinsi">
              <Form.Label className="fw-bold">
                <i className="fas fa-map-marker-alt me-1"></i>
                Provinsi
              </Form.Label>
              <Form.Select
                value={filters?.provinsi || ''}
                onChange={(e) => handleFilterChange('provinsi', e.target.value)}
              >
                <option value="">Semua Provinsi</option>
                <option value="DKI Jakarta">DKI Jakarta</option>
                <option value="Jawa Barat">Jawa Barat</option>
                <option value="Jawa Tengah">Jawa Tengah</option>
                <option value="Jawa Timur">Jawa Timur</option>
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group controlId="filterSort">
              <Form.Label className="fw-bold">
                <i className="fas fa-sort-amount-down me-1"></i>
                Urutkan
              </Form.Label>
              <Form.Select
                value={filters?.sort || 'desc'}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
              >
                <option value="desc">Terbaru</option>
                <option value="asc">Terlama</option>
                <option value="pagu_desc">Nilai Tertinggi</option>
                <option value="pagu_asc">Nilai Terendah</option>
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={3} className="d-flex align-items-end">
            <div className="d-flex gap-2 w-100">
              <Button 
                variant="outline-secondary" 
                onClick={handleReset}
                className="w-50"
              >
                <i className="fas fa-redo me-1"></i>
                Reset Filter
              </Button>
              <Button 
                variant="primary"
                className="w-50"
              >
                <i className="fas fa-filter me-1"></i>
                Terapkan
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default SearchFilters;