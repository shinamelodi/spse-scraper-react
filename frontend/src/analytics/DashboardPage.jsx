// src/analytics/DashboardPage.jsx (versi tanpa chart)
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Tabs, Tab, Button, Badge, ProgressBar } from 'react-bootstrap';
import { useApi } from '../contexts/ApiContext';
import { useAuth } from '../auth/AuthContext';
import StatsCard from './StatsCard';
import { trackPageView } from '../utils/analytics';

const DashboardPage = () => {
  const { searchHistory, lastSearch, backendStatus } = useApi();
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');

  useEffect(() => {
    trackPageView('Analytics Dashboard');
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockData = {
        summary: {
          totalSearches: 156,
          savedSearches: 12,
          vendorsTracked: 8,
          packagesFound: 342,
          exportCount: 24,
          favoriteLPSE: 'Kementerian PUPR'
        },
        searchesByType: {
          vendor: 89,
          package: 67
        },
        searchesByLPSE: [
          { name: 'Kementerian PUPR', value: 45 },
          { name: 'Kemenkeu', value: 23 },
          { name: 'Pertanian', value: 18 },
          { name: 'Jabar Prov', value: 32 },
          { name: 'Nasional', value: 38 }
        ],
        searchesByTime: [
          { day: 'Mon', value: 12 },
          { day: 'Tue', value: 19 },
          { day: 'Wed', value: 8 },
          { day: 'Thu', value: 15 },
          { day: 'Fri', value: 22 },
          { day: 'Sat', value: 17 },
          { day: 'Sun', value: 14 }
        ],
        topKeywords: [
          { keyword: 'Jalan', count: 45 },
          { keyword: 'Gedung', count: 32 },
          { keyword: 'Jembatan', count: 28 },
          { keyword: 'Konsultan', count: 21 },
          { keyword: 'Peralatan', count: 18 }
        ],
        topVendors: [
          { vendor: 'Adhi Karya', count: 23 },
          { vendor: 'Wijaya Karya', count: 18 },
          { vendor: 'Waskita Karya', count: 15 },
          { vendor: 'Pembangunan Perumahan', count: 12 },
          { vendor: 'Nindya Karya', count: 9 }
        ]
      };
      
      setDashboardData(mockData);
      setLoading(false);
    }, 1000);
  };

  if (loading || !dashboardData) {
    return (
      <Container className="py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Memuat dashboard analytics...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="header-gradient mb-4 p-4 rounded" style={{
        background: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
      }}>
        <Row className="align-items-center">
          <Col md={8}>
            <h1 className="display-6 fw-bold text-white mb-2">
              <i className="fas fa-chart-line me-3"></i>Analytics Dashboard
            </h1>
            <p className="lead mb-0 text-white opacity-90">
              Analisis data pencarian dan tren tender Anda
              <Badge bg="light" text="dark" className="ms-2">
                <i className="fas fa-user me-1"></i>{user?.name || 'User'}
              </Badge>
            </p>
          </Col>
          <Col md={4} className="text-md-end">
            <div className="btn-group">
              <Button 
                variant={timeRange === '7days' ? 'light' : 'outline-light'} 
                size="sm"
                onClick={() => setTimeRange('7days')}
              >
                7 Hari
              </Button>
              <Button 
                variant={timeRange === '30days' ? 'light' : 'outline-light'} 
                size="sm"
                onClick={() => setTimeRange('30days')}
              >
                30 Hari
              </Button>
              <Button 
                variant={timeRange === '90days' ? 'light' : 'outline-light'} 
                size="sm"
                onClick={() => setTimeRange('90days')}
              >
                90 Hari
              </Button>
            </div>
          </Col>
        </Row>
      </div>

      {/* Stats Cards */}
      <Row className="g-4 mb-4">
        <Col md={2} sm={6}>
          <StatsCard
            title="Total Pencarian"
            value={dashboardData.summary.totalSearches}
            icon="fas fa-search"
            color="primary"
            change="+12%"
          />
        </Col>
        <Col md={2} sm={6}>
          <StatsCard
            title="Vendor Dilacak"
            value={dashboardData.summary.vendorsTracked}
            icon="fas fa-building"
            color="success"
            change="+5"
          />
        </Col>
        <Col md={2} sm={6}>
          <StatsCard
            title="Paket Ditemukan"
            value={dashboardData.summary.packagesFound}
            icon="fas fa-file-contract"
            color="info"
            change="+342"
          />
        </Col>
        <Col md={2} sm={6}>
          <StatsCard
            title="Export Data"
            value={dashboardData.summary.exportCount}
            icon="fas fa-download"
            color="warning"
            change="+8"
          />
        </Col>
        <Col md={2} sm={6}>
          <StatsCard
            title="Saved Searches"
            value={dashboardData.summary.savedSearches}
            icon="fas fa-bookmark"
            color="danger"
            change="+3"
          />
        </Col>
        <Col md={2} sm={6}>
          <StatsCard
            title="Favorite LPSE"
            value={dashboardData.summary.favoriteLPSE}
            icon="fas fa-star"
            color="purple"
            subtitle="Most searched"
          />
        </Col>
      </Row>

      {/* Charts Section */}
      <Tabs defaultActiveKey="overview" className="mb-4">
        <Tab eventKey="overview" title="Overview">
          <Row className="g-4 mt-2">
            <Col lg={8}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <Card.Title className="d-flex justify-content-between align-items-center">
                    <span><i className="fas fa-chart-bar me-2"></i>Pencarian per Hari</span>
                    <Badge bg="info">7 Hari Terakhir</Badge>
                  </Card.Title>
                  <div className="mt-4">
                    {dashboardData.searchesByTime.map((item, index) => (
                      <div key={index} className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span>{item.day}</span>
                          <span>{item.value} pencarian</span>
                        </div>
                        <ProgressBar 
                          now={(item.value / 25) * 100} 
                          variant="primary" 
                          className="mb-2"
                          style={{ height: '10px' }}
                        />
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={4}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <Card.Title>
                    <i className="fas fa-chart-pie me-2"></i>Tipe Pencarian
                  </Card.Title>
                  <div className="text-center mt-4">
                    <div style={{ 
                      width: '150px', 
                      height: '150px', 
                      borderRadius: '50%',
                      background: 'conic-gradient(#667eea 0% 57%, #764ba2 57% 100%)',
                      margin: '0 auto'
                    }}></div>
                    <div className="mt-3">
                      <div className="d-flex align-items-center mb-2">
                        <div style={{ width: '15px', height: '15px', backgroundColor: '#667eea', marginRight: '10px' }}></div>
                        <span>Vendor Search: {dashboardData.searchesByType.vendor}</span>
                      </div>
                      <div className="d-flex align-items-center">
                        <div style={{ width: '15px', height: '15px', backgroundColor: '#764ba2', marginRight: '10px' }}></div>
                        <span>Package Search: {dashboardData.searchesByType.package}</span>
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
        
        {/* Tab lainnya tetap sama */}
      </Tabs>
      
      {/* Sisa kode tetap sama */}
    </Container>
  );
};

export default DashboardPage;
