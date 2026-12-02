import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, 
  Button, Dropdown, Form, 
  Badge, Alert, Spinner, Table
} from 'react-bootstrap';
import { 
  Line, Bar, Pie, Doughnut 
} from 'react-chartjs-2';
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { useAnalytics } from '../contexts/AnalyticsContext';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdvancedDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const { trackPageView } = useAnalytics();
  
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');
  const [dashboardData, setDashboardData] = useState({
    summary: {
      totalSearches: 0,
      successfulSearches: 0,
      exportCount: 0,
      favoriteCount: 0,
      vendorsTracked: 0,
      packagesFound: 0
    },
    searchTrends: [],
    vendorDistribution: [],
    lpseActivity: [],
    searchTypes: [],
    recentActivity: [],
    topSearches: [],
    performanceMetrics: {
      avgSearchTime: '1.2s',
      successRate: '92%',
      dataAccuracy: '95%',
      uptime: '99.8%'
    }
  });

  // Track page view
  useEffect(() => {
    trackPageView('advanced-dashboard');
  }, [trackPageView]);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, [timeRange]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock data based on time range
      const mockData = generateMockData(timeRange);
      setDashboardData(mockData);
      
      showNotification('Dashboard data loaded successfully', 'success');
    } catch (error) {
      console.error('Error loading dashboard:', error);
      showNotification('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (range) => {
    const baseData = {
      summary: {
        totalSearches: Math.floor(Math.random() * 100) + 50,
        successfulSearches: Math.floor(Math.random() * 80) + 40,
        exportCount: Math.floor(Math.random() * 30) + 10,
        favoriteCount: Math.floor(Math.random() * 20) + 5,
        vendorsTracked: Math.floor(Math.random() * 15) + 5,
        packagesFound: Math.floor(Math.random() * 40) + 20
      },
      searchTrends: generateSearchTrends(range),
      vendorDistribution: [
        { name: 'PT Adhi Karya', count: 12, value: 'Rp 8.5 T' },
        { name: 'PT Waskita Karya', count: 10, value: 'Rp 7.2 T' },
        { name: 'PT Wijaya Karya', count: 8, value: 'Rp 5.9 T' },
        { name: 'PT PP (Persero)', count: 7, value: 'Rp 4.8 T' },
        { name: 'PT Hutama Karya', count: 5, value: 'Rp 3.5 T' }
      ],
      lpseActivity: [
        { name: 'Kementerian PU', count: 45, color: '#007bff' },
        { name: 'Kementerian Keuangan', count: 32, color: '#28a745' },
        { name: 'Pemprov Jawa Barat', count: 28, color: '#17a2b8' },
        { name: 'SPSE Nasional', count: 25, color: '#ffc107' },
        { name: 'Kementerian Perindustrian', count: 18, color: '#dc3545' }
      ],
      searchTypes: [
        { type: 'Vendor Search', count: 65, color: '#007bff' },
        { type: 'Package Search', count: 45, color: '#28a745' },
        { type: 'SBU Search', count: 30, color: '#ffc107' },
        { type: 'Batch Search', count: 12, color: '#6f42c1' }
      ],
      recentActivity: [
        { id: 1, user: user?.name || 'Demo User', action: 'Vendor Search', target: 'PT Adhi Karya', time: '10:30', result: '5 found' },
        { id: 2, user: 'User 2', action: 'Package Search', target: 'jalan', time: '09:45', result: '12 found' },
        { id: 3, user: user?.name || 'Demo User', action: 'SBU Search', target: 'WIKA', time: '09:15', result: '3 found' },
        { id: 4, user: 'User 3', action: 'Export Data', target: 'vendor-export', time: '08:30', result: 'CSV generated' },
        { id: 5, user: user?.name || 'Demo User', action: 'Add Favorite', target: 'PT Waskita', time: '08:00', result: 'Added' }
      ],
      topSearches: [
        { query: 'Adhi Karya', count: 15, type: 'vendor' },
        { query: 'jalan', count: 12, type: 'package' },
        { query: 'Waskita', count: 10, type: 'vendor' },
        { query: 'bangunan', count: 8, type: 'package' },
        { query: 'WIKA', count: 7, type: 'sbu' },
        { query: 'gedung', count: 6, type: 'package' },
        { query: 'PP', count: 5, type: 'vendor' }
      ],
      performanceMetrics: {
        avgSearchTime: `${(Math.random() * 2 + 0.5).toFixed(1)}s`,
        successRate: `${Math.floor(Math.random() * 10) + 90}%`,
        dataAccuracy: `${Math.floor(Math.random() * 5) + 95}%`,
        uptime: `${(Math.random() * 0.5 + 99.5).toFixed(1)}%`
      }
    };
    
    return baseData;
  };

  const generateSearchTrends = (range) => {
    const days = range === '7days' ? 7 : range === '30days' ? 30 : 90;
    const trends = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      trends.push({
        date: format(date, 'dd/MM'),
        searches: Math.floor(Math.random() * 20) + 5,
        vendors: Math.floor(Math.random() * 15) + 3,
        packages: Math.floor(Math.random() * 10) + 2
      });
    }
    
    return trends;
  };

  // Chart configurations
  const searchTrendsChart = {
    labels: dashboardData.searchTrends.map(t => t.date),
    datasets: [
      {
        label: 'Total Searches',
        data: dashboardData.searchTrends.map(t => t.searches),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Vendor Searches',
        data: dashboardData.searchTrends.map(t => t.vendors),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Package Searches',
        data: dashboardData.searchTrends.map(t => t.packages),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const searchTypesChart = {
    labels: dashboardData.searchTypes.map(t => t.type),
    datasets: [{
      data: dashboardData.searchTypes.map(t => t.count),
      backgroundColor: dashboardData.searchTypes.map(t => t.color),
      borderWidth: 1
    }]
  };

  const lpseActivityChart = {
    labels: dashboardData.lpseActivity.map(l => l.name),
    datasets: [{
      data: dashboardData.lpseActivity.map(l => l.count),
      backgroundColor: dashboardData.lpseActivity.map(l => l.color),
      borderWidth: 1
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Search Trends'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const handleExportReport = () => {
    showNotification('Exporting dashboard report...', 'info');
    // Simulate export
    setTimeout(() => {
      showNotification('Dashboard report exported successfully', 'success');
    }, 1000);
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  if (loading) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Loading advanced dashboard...</p>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="display-6 fw-bold">
                <i className="fas fa-chart-line me-2"></i>
                Advanced Analytics Dashboard
              </h1>
              <p className="text-muted">
                Deep insights and analytics for SPSE Scraper
              </p>
            </div>
            <div className="d-flex gap-2">
              <Dropdown>
                <Dropdown.Toggle variant="outline-primary" size="sm">
                  <i className="fas fa-calendar me-1"></i>
                  {timeRange === '7days' ? '7 Days' : 
                   timeRange === '30days' ? '30 Days' : '90 Days'}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => setTimeRange('7days')}>
                    7 Days
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setTimeRange('30days')}>
                    30 Days
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setTimeRange('90days')}>
                    90 Days
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              <Button 
                variant="outline-secondary" 
                size="sm"
                onClick={handleRefresh}
              >
                <i className="fas fa-sync-alt"></i>
              </Button>
              <Button 
                variant="success" 
                size="sm"
                onClick={handleExportReport}
              >
                <i className="fas fa-download me-1"></i>
                Export Report
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={2} className="mb-3">
          <Card className="shadow-sm border-primary h-100">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-primary">
                {dashboardData.summary.totalSearches}
              </div>
              <small className="text-muted">Total Searches</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2} className="mb-3">
          <Card className="shadow-sm border-success h-100">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-success">
                {dashboardData.summary.successfulSearches}
              </div>
              <small className="text-muted">Successful</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2} className="mb-3">
          <Card className="shadow-sm border-info h-100">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-info">
                {dashboardData.summary.exportCount}
              </div>
              <small className="text-muted">Exports</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2} className="mb-3">
          <Card className="shadow-sm border-warning h-100">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-warning">
                {dashboardData.summary.favoriteCount}
              </div>
              <small className="text-muted">Favorites</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2} className="mb-3">
          <Card className="shadow-sm border-danger h-100">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-danger">
                {dashboardData.summary.vendorsTracked}
              </div>
              <small className="text-muted">Vendors Tracked</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2} className="mb-3">
          <Card className="shadow-sm border-secondary h-100">
            <Card.Body className="text-center">
              <div className="display-6 fw-bold text-secondary">
                {dashboardData.summary.packagesFound}
              </div>
              <small className="text-muted">Packages Found</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Row 1 */}
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-chart-line me-2"></i>
                Search Trends
              </h6>
            </Card.Header>
            <Card.Body>
              <Line data={searchTrendsChart} options={chartOptions} />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-chart-pie me-2"></i>
                Search Types Distribution
              </h6>
            </Card.Header>
            <Card.Body>
              <Doughnut data={searchTypesChart} />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Charts Row 2 */}
      <Row className="mb-4">
        <Col lg={6}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-university me-2"></i>
                LPSE Activity
              </h6>
            </Card.Header>
            <Card.Body>
              <Bar 
                data={lpseActivityChart} 
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      display: false
                    }
                  }
                }}
              />
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-tachometer-alt me-2"></i>
                Performance Metrics
              </h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6} className="mb-3">
                  <div className="text-center p-3 bg-primary bg-opacity-10 rounded">
                    <div className="display-5 fw-bold text-primary">
                      {dashboardData.performanceMetrics.avgSearchTime}
                    </div>
                    <small className="text-muted">Avg Search Time</small>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="text-center p-3 bg-success bg-opacity-10 rounded">
                    <div className="display-5 fw-bold text-success">
                      {dashboardData.performanceMetrics.successRate}
                    </div>
                    <small className="text-muted">Success Rate</small>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="text-center p-3 bg-info bg-opacity-10 rounded">
                    <div className="display-5 fw-bold text-info">
                      {dashboardData.performanceMetrics.dataAccuracy}
                    </div>
                    <small className="text-muted">Data Accuracy</small>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="text-center p-3 bg-warning bg-opacity-10 rounded">
                    <div className="display-5 fw-bold text-warning">
                      {dashboardData.performanceMetrics.uptime}
                    </div>
                    <small className="text-muted">System Uptime</small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Bottom Row - Tables */}
      <Row className="mb-4">
        <Col lg={6}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-fire me-2 text-danger"></i>
                Top Searches
              </h6>
            </Card.Header>
            <Card.Body className="p-0">
              <Table hover responsive className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Query</th>
                    <th>Type</th>
                    <th>Count</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.topSearches.map((search, index) => (
                    <tr key={index}>
                      <td>
                        <strong>{search.query}</strong>
                      </td>
                      <td>
                        <Badge bg={
                          search.type === 'vendor' ? 'primary' :
                          search.type === 'package' ? 'success' : 'warning'
                        }>
                          {search.type}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg="info">{search.count}</Badge>
                      </td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => {
                            if (search.type === 'vendor') {
                              navigate(`/vendor?q=${encodeURIComponent(search.query)}`);
                            } else if (search.type === 'package') {
                              navigate(`/package?q=${encodeURIComponent(search.query)}`);
                            } else {
                              navigate(`/sbu?q=${encodeURIComponent(search.query)}`);
                            }
                          }}
                        >
                          <i className="fas fa-redo"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="shadow-sm h-100">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-history me-2"></i>
                Recent Activity
              </h6>
            </Card.Header>
            <Card.Body className="p-0">
              <Table hover responsive className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>User</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Result</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentActivity.map((activity) => (
                    <tr key={activity.id}>
                      <td>
                        <small>{activity.user}</small>
                      </td>
                      <td>
                        <Badge bg={
                          activity.action.includes('Search') ? 'primary' :
                          activity.action.includes('Export') ? 'success' : 'warning'
                        }>
                          {activity.action}
                        </Badge>
                      </td>
                      <td>
                        <small>{activity.target}</small>
                      </td>
                      <td>
                        <Badge bg="info">{activity.result}</Badge>
                      </td>
                      <td>
                        <small>{activity.time}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Insights */}
      <Row>
        <Col>
          <Card className="shadow-sm">
            <Card.Header className="bg-light">
              <h6 className="mb-0">
                <i className="fas fa-lightbulb me-2 text-warning"></i>
                Insights & Recommendations
              </h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4}>
                  <div className="d-flex mb-3">
                    <div className="flex-shrink-0">
                      <i className="fas fa-chart-line text-primary"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h6>Peak Hours</h6>
                      <p className="small text-muted mb-0">
                        Most searches happen between 09:00 - 11:00
                      </p>
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="d-flex mb-3">
                    <div className="flex-shrink-0">
                      <i className="fas fa-building text-success"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h6>Top Vendor</h6>
                      <p className="small text-muted mb-0">
                        PT Adhi Karya is the most searched vendor
                      </p>
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="d-flex mb-3">
                    <div className="flex-shrink-0">
                      <i className="fas fa-university text-info"></i>
                    </div>
                    <div className="flex-grow-1 ms-3">
                      <h6>Active LPSE</h6>
                      <p className="small text-muted mb-0">
                        Kementerian PU has the most tender activity
                      </p>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdvancedDashboardPage;