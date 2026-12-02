// components/search/PopularVendors.jsx
import React from 'react';
import { Card, Button, Row, Col } from 'react-bootstrap';
import { POPULAR_VENDORS } from '../../utils/constants';
import { useSearch } from '../../contexts/SearchContext';
import { useSearch as useSearchHook } from '../../hooks/useSearch';

const PopularVendors = () => {
  const { setKeyword } = useSearch();
  const { performSearch } = useSearchHook();

  const handleVendorClick = (vendor) => {
    setKeyword(vendor);
    setTimeout(() => performSearch(), 100);
  };

  return (
    <Card className="mt-4">
      <Card.Body>
        <Card.Title>
          <i className="fas fa-crown me-2"></i>
          Vendor Populer
        </Card.Title>
        <Row>
          {POPULAR_VENDORS.map(vendor => (
            <Col key={vendor} sm={6} md={4} lg={3} className="mb-2">
              <Button 
                variant="outline-primary" 
                className="w-100"
                onClick={() => handleVendorClick(vendor)}
              >
                <i className="fas fa-building me-1"></i>
                {vendor}
              </Button>
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
};

export default PopularVendors;