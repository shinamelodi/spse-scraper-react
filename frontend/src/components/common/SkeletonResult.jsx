import React from 'react';
import { Card, Placeholder, Row, Col } from 'react-bootstrap';

const SkeletonResult = ({ type = 'vendor', count = 3 }) => {
  const skeletons = Array.from({ length: count }, (_, i) => i);
  
  if (type === 'vendor') {
    return skeletons.map((_, index) => (
      <Card key={index} className="mb-3 border-0 shadow-sm">
        <Card.Body>
          <Row className="g-3">
            <Col xs={12}>
              <Placeholder as={Card.Title} animation="wave">
                <Placeholder xs={8} />
              </Placeholder>
            </Col>
            
            <Col xs={12} md={8}>
              <Placeholder animation="wave">
                <Placeholder xs={12} size="lg" className="mb-2" />
                <Placeholder xs={10} className="mb-1" />
                <Placeholder xs={8} />
              </Placeholder>
            </Col>
            
            <Col xs={12} md={4}>
              <div className="d-flex flex-column gap-2">
                <Placeholder animation="wave" className="rounded-pill">
                  <Placeholder xs={12} size="lg" />
                </Placeholder>
                <Placeholder animation="wave">
                  <Placeholder xs={12} />
                </Placeholder>
                <Placeholder animation="wave">
                  <Placeholder xs={12} />
                </Placeholder>
              </div>
            </Col>
            
            <Col xs={12}>
              <div className="d-flex gap-2">
                <Placeholder.Button animation="wave" xs={3} />
                <Placeholder.Button animation="wave" xs={3} />
                <Placeholder.Button animation="wave" xs={3} />
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    ));
  }
  
  // Skeleton untuk paket
  return skeletons.map((_, index) => (
    <Card key={index} className="mb-3">
      <Card.Body>
        <div className="d-flex align-items-start mb-3">
          <Placeholder animation="wave" className="rounded-pill me-3">
            <Placeholder xs={3} size="lg" />
          </Placeholder>
          <div className="flex-grow-1">
            <Placeholder animation="wave">
              <Placeholder xs={10} size="lg" className="mb-2" />
              <Placeholder xs={8} />
            </Placeholder>
          </div>
        </div>
        
        <Row className="g-3">
          <Col xs={6} md={3}>
            <Placeholder animation="wave">
              <small className="text-muted d-block mb-1">Kode Tender</small>
              <Placeholder xs={12} />
            </Placeholder>
          </Col>
          <Col xs={6} md={3}>
            <Placeholder animation="wave">
              <small className="text-muted d-block mb-1">Nilai Pagu</small>
              <Placeholder xs={12} />
            </Placeholder>
          </Col>
          <Col xs={6} md={3}>
            <Placeholder animation="wave">
              <small className="text-muted d-block mb-1">Tanggal</small>
              <Placeholder xs={12} />
            </Placeholder>
          </Col>
          <Col xs={6} md={3}>
            <Placeholder animation="wave">
              <small className="text-muted d-block mb-1">LPSE</small>
              <Placeholder xs={12} />
            </Placeholder>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  ));
};

// Mobile Skeleton
export const MobileSkeleton = () => (
  <div className="d-block d-md-none">
    {Array.from({ length: 3 }, (_, i) => (
      <Card key={i} className="mb-3">
        <Card.Body>
          <Placeholder animation="wave">
            <Placeholder xs={8} size="lg" className="mb-2" />
            <Placeholder xs={10} className="mb-1" />
            <Placeholder xs={6} />
          </Placeholder>
        </Card.Body>
      </Card>
    ))}
  </div>
);

export default SkeletonResult;