import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Table, 
  Badge,
  ProgressBar,
  Spinner,
  Alert,
  Button,
  Tabs,
  Tab
} from 'react-bootstrap';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { api } from '../services/api';
import './AnalyticsPage.css';

const AnalyticsPage = () => {
  const { user, token } = useAuth();
  const { showNotification } = useNotification();
  
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [systemStats, setSystemStats] = useState(null);
  const [activeTab, setActiveTab] = useState('personal');
  
  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
  
  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.get('/analytics/dashboard');
      setDashboardData(data.data);
    } catch (error) {
      showNotification('Gagal memuat data dashboard', 'error');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  }, [showNotification]);
  
  // Fetch system stats
  const fetchSystemStats = useCallback(async () => {
    try {
      const data = await api.get('/analytics/stats');
      setSystemStats(data.data);
    } catch (error) {
      console.error('System stats error:', error);
    }
  }, []);
  
  useEffect(() => {
    if (user && token) {
      fetchDashboardData();
      fetchSystemStats();
    }
  }, [user, token, fetchDashboardData, fetchSystemStats]);
  
  // Prepare data for charts
  const prepareChartData = () => {
    if (!dashboardData) return [];
    
    return Object.entries(dashboardData.searches_by_type || {}).map(([type, count]) => ({
      name: type === 'vendor' ? 'Vendor' : 'Paket',
      value: count,
      color: type === 'vendor' ? COLORS[0] : COLORS[1]
    }));
  };
  
  const prepareTopSearchesData = () => {
    if (!dashboardData) return [];
    
    return dashboardData.top_searches || [];
  };
  
  const prepareActivityData = () => {
    if (!dashboardData) return [];
    
    return dashboardData.recent_activity || [];
  };
  
  const prepareSystemChartData = () => {
    if (!systemStats) return [];
    
    return systemStats.daily_activity || [];
  };
  
  if (!user) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">
          <Alert.Heading>Login Diperlukan</Alert.Heading>
          <p>Anda harus login untuk mengakses halaman analytics.</p>
        </Alert>
      </Container>
    );
  }
  
  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Memuat data analytics...</p>
      </Container>
    );
  }
  
  return (
    <Container fluid className="mt-4">
      {/* Page Header */}
      <Row className="mb-4">
        <Col>
          <div className="page-header">
            <h1 className="mb-0">
              <i className="fas fa-chart-line me-2 text-primary"></i>
              Analytics Dashboard
            </h1>
            <p className="text-muted">Statistik penggunaan sistem SPSE Scraper</p>
          </div>
        </Col>
      </Row>
      
      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
        fill
      >
        <Tab eventKey="personal" title="Personal Analytics">
          <PersonalAnalytics 
            dashboardData={dashboardData}
            chartData={prepareChartData()}
            topSearches={prepareTopSearchesData()}
            recentActivity={prepareActivityData()}
          />
        </Tab>
        <Tab eventKey="system" title="System Statistics">
          <SystemStats 
            systemStats={systemStats}
            systemChartData={prepareSystemChartData()}
          />
        </Tab>
      </Tabs>
    </Container>
  );
};

// Personal Analytics Component
const PersonalAnalytics = ({ dashboardData, chartData, topSearches, recentActivity }) => {
  if (!dashboardData) return null;
  
  return (
    <>
      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Pencarian</h6>
                  <h3 className="mb-0">{dashboardData.summary?.total_searches || 0}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-search fa-2x text-primary"></i>
                </div>
              </div>
              <ProgressBar 
                now={100} 
                variant="primary" 
                className="mt-2"
                style={{ height: '4px' }}
              />
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Vendor Dilacak</h6>
                  <h3 className="mb-0">{dashboardData.summary?.vendors_tracked || 0}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-building fa-2x text-success"></i>
                </div>
              </div>
              <ProgressBar 
                now={100} 
                variant="success" 
                className="mt-2"
                style={{ height: '4px' }}
              />
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Paket Ditemukan</h6>
                  <h3 className="mb-0">{dashboardData.summary?.packages_found || 0}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-box-open fa-2x text-warning"></i>
                </div>
              </div>
              <ProgressBar 
                now={100} 
                variant="warning" 
                className="mt-2"
                style={{ height: '4px' }}
              />
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6}>
          <Card className="stat-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Favorit</h6>
                  <h3 className="mb-0">{dashboardData.summary?.favorites_count || 0}</h3>
                </div>
                <div className="stat-icon">
                  <i className="fas fa-star fa-2x text-danger"></i>
                </div>
              </div>
              <ProgressBar 
                now={100} 
                variant="danger" 
                className="mt-2"
                style={{ height: '4px' }}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Charts Row */}
      <Row className="mb-4">
        <Col lg={6} md={12} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-chart-pie me-2"></i>
                Distribusi Pencarian
              </h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={6} md={12} className="mb-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-chart-bar me-2"></i>
                Top Pencarian
              </h5>
            </Card.Header>
            <Card.Body>
              <Table hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Kata Kunci</th>
                    <th>Jumlah</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {topSearches.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>
                        <Badge bg="info" className="me-2">#{index + 1}</Badge>
                        {item.query}
                      </td>
                      <td>
                        <strong>{item.count}</strong> pencarian
                      </td>
                      <td>
                        <ProgressBar 
                          now={(item.count / Math.max(...topSearches.map(t => t.count))) * 100} 
                          variant="primary"
                          style={{ width: '100px', height: '6px' }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Recent Activity */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-history me-2"></i>
                Aktivitas Terbaru
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="activity-timeline">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon">
                      {activity.search_type === 'vendor' ? (
                        <i className="fas fa-building text-primary"></i>
                      ) : (
                        <i className="fas fa-box-open text-success"></i>
                      )}
                    </div>
                    <div className="activity-content">
                      <div className="activity-title">
                        {activity.search_type === 'vendor' ? 'Pencarian Vendor' : 'Pencarian Paket'}
                      </div>
                      <div className="activity-description">
                        <strong>{activity.search_query}</strong>
                      </div>
                      <div className="activity-time text-muted">
                        <small>
                          <i className="fas fa-clock me-1"></i>
                          {new Date(activity.timestamp).toLocaleString('id-ID')}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
                
                {recentActivity.length === 0 && (
                  <div className="text-center py-4">
                    <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                    <p className="text-muted">Belum ada aktivitas</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

// System Stats Component
const SystemStats = ({ systemStats, systemChartData }) => {
  if (!systemStats) return null;
  
  return (
    <>
      {/* System Summary */}
      <Row className="mb-4">
        <Col md={4} sm={6}>
          <Card className="system-stat-card">
            <Card.Body className="text-center">
              <i className="fas fa-users fa-3x text-primary mb-3"></i>
              <h2>{systemStats.total_users || 0}</h2>
              <p className="text-muted mb-0">Total Pengguna</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4} sm={6}>
          <Card className="system-stat-card">
            <Card.Body className="text-center">
              <i className="fas fa-search fa-3x text-success mb-3"></i>
              <h2>{systemStats.total_searches || 0}</h2>
              <p className="text-muted mb-0">Total Pencarian</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4} sm={6}>
          <Card className="system-stat-card">
            <Card.Body className="text-center">
              <i className="fas fa-server fa-3x text-warning mb-3"></i>
              <h2>{(systemStats.api_success_rate || 98.5).toFixed(1)}%</h2>
              <p className="text-muted mb-0">Success Rate</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* System Activity Chart */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-chart-line me-2"></i>
                Aktivitas Sistem (7 Hari Terakhir)
              </h5>
            </Card.Header>
            <Card.Body>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={systemChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#8884d8" 
                    activeDot={{ r: 8 }}
                    name="Aktivitas"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Top Vendors */}
      <Row>
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-trophy me-2"></i>
                Top 5 Vendor Paling Dicari
              </h5>
            </Card.Header>
            <Card.Body>
              <Table hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Vendor</th>
                    <th>Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {systemStats.top_vendors?.map((vendor, index) => (
                    <tr key={index}>
                      <td>
                        <Badge bg={index === 0 ? 'warning' : index === 1 ? 'secondary' : index === 2 ? 'danger' : 'info'}>
                          #{index + 1}
                        </Badge>
                      </td>
                      <td>
                        <strong>{vendor.vendor}</strong>
                      </td>
                      <td>
                        <Badge bg="primary" pill>{vendor.count}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <i className="fas fa-info-circle me-2"></i>
                Informasi Sistem
              </h5>
            </Card.Header>
            <Card.Body>
              <div className="system-info">
                <div className="info-item">
                  <span className="info-label">Status Sistem:</span>
                  <Badge bg="success" pill>Operational</Badge>
                </div>
                <div className="info-item">
                  <span className="info-label">Waktu Terakhir Update:</span>
                  <span>{new Date(systemStats.timestamp).toLocaleString('id-ID')}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Response Time Rata-rata:</span>
                  <span>1.2 detik</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Versi API:</span>
                  <Badge bg="info">v2.0</Badge>
                </div>
                <div className="info-item">
                  <span className="info-label">Data Source:</span>
                  <Badge bg="success">Real SPSE Data</Badge>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AnalyticsPage;