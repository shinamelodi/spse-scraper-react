import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Container, Row, Col, Card, Table, Badge, 
  Button, Form, Pagination, Spinner, Alert 
} from 'react-bootstrap';
import { AuthContext } from '../contexts/AuthContext';
import { NotificationContext } from '../contexts/NotificationContext';
import { formatDistanceToNow, format } from 'date-fns';
import { id } from 'date-fns/locale';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    type: 'all',
    days: 30
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1
  });
  
  const { token, isAuthenticated } = useContext(AuthContext);
  const { showNotification } = useContext(NotificationContext);
  const navigate = useNavigate();

  const fetchHistory = async (page = 1) => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: pagination.limit,
        days: filters.days,
        ...(filters.type !== 'all' && { type: filters.type })
      });

      const response = await fetch(
        `http://localhost:5000/api/history/history?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await response.json();
      
      if (data.success) {
        setHistory(data.history);
        setPagination(data.pagination);
      } else {
        showNotification('error', 'Gagal mengambil riwayat pencarian');
      }
    } catch (error) {
      showNotification('error', 'Terjadi kesalahan saat mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/history/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const deleteHistory = async (id) => {
    if (!window.confirm('Hapus riwayat pencarian ini?')) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/history/history/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        showNotification('success', 'Riwayat berhasil dihapus');
        fetchHistory(pagination.page);
        fetchStats();
      } else {
        showNotification('error', 'Gagal menghapus riwayat');
      }
    } catch (error) {
      showNotification('error', 'Terjadi kesalahan');
    }
  };

  const clearAllHistory = async () => {
    if (!window.confirm('Hapus semua riwayat pencarian?')) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/history/clear', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        showNotification('success', 'Semua riwayat berhasil dihapus');
        setHistory([]);
        fetchStats();
      } else {
        showNotification('error', 'Gagal menghapus riwayat');
      }
    } catch (error) {
      showNotification('error', 'Terjadi kesalahan');
    }
  };

  const replaySearch = (historyItem) => {
    const query = historyItem.query;
    
    if (historyItem.search_type === 'vendor') {
      navigate('/vendor', { 
        state: { 
          initialQuery: query,
          lpseCode: historyItem.lpse_code 
        } 
      });
    } else if (historyItem.search_type === 'package') {
      navigate('/package', { 
        state: { 
          initialQuery: query,
          lpseCode: historyItem.lpse_code 
        } 
      });
    }
  };

  const getTypeBadge = (type) => {
    const types = {
      'vendor': { variant: 'primary', label: 'Rekanan' },
      'package': { variant: 'success', label: 'Paket' },
      'lpse': { variant: 'info', label: 'LPSE' },
      'sbu': { variant: 'warning', label: 'SBU' }
    };
    
    const typeInfo = types[type] || { variant: 'secondary', label: type };
    return <Badge bg={typeInfo.variant}>{typeInfo.label}</Badge>;
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
      fetchStats();
    }
  }, [isAuthenticated, filters]);

  if (!isAuthenticated) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Anda perlu login</Alert.Heading>
          <p>Silakan login untuk melihat riwayat pencarian Anda.</p>
          <hr />
          <Button variant="warning" onClick={() => navigate('/auth')}>
            Login Sekarang
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <h2 className="mb-3">
            <i className="fas fa-history me-2"></i>
            Riwayat Pencarian
          </h2>
          <p className="text-muted">
            Lihat dan kelola semua pencarian yang telah Anda lakukan
          </p>
        </Col>
      </Row>

      {/* Stats Cards */}
      {stats && (
        <Row className="mb-4">
          {stats.by_type.map((stat, index) => (
            <Col key={index} md={3} sm={6}>
              <Card className="h-100 shadow-sm">
                <Card.Body className="text-center">
                  <h3 className="text-primary">{stat.count}</h3>
                  <p className="mb-0">
                    {getTypeBadge(stat.type)}
                  </p>
                  <small className="text-muted">
                    Avg: {Math.round(stat.avg_results)} hasil
                  </small>
                </Card.Body>
              </Card>
            </Col>
          ))}
          
          <Col md={3} sm={6}>
            <Card className="h-100 shadow-sm">
              <Card.Body className="text-center">
                <h3 className="text-success">
                  {stats.top_lpse.length}
                </h3>
                <p className="mb-0">LPSE Paling Sering</p>
                <small className="text-muted">
                  {stats.top_lpse[0]?.lpse_code || '-'}
                </small>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Filters */}
      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Jenis Pencarian</Form.Label>
                <Form.Select 
                  value={filters.type}
                  onChange={(e) => setFilters({...filters, type: e.target.value})}
                >
                  <option value="all">Semua Jenis</option>
                  <option value="vendor">Rekanan</option>
                  <option value="package">Paket</option>
                  <option value="sbu">SBU</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Periode (hari)</Form.Label>
                <Form.Select 
                  value={filters.days}
                  onChange={(e) => setFilters({...filters, days: e.target.value})}
                >
                  <option value={7}>7 Hari</option>
                  <option value={30}>30 Hari</option>
                  <option value={90}>90 Hari</option>
                  <option value={365}>1 Tahun</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4} className="d-flex align-items-end">
              <Button 
                variant="outline-danger" 
                onClick={clearAllHistory}
                className="w-100"
              >
                <i className="fas fa-trash-alt me-2"></i>
                Hapus Semua
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* History Table */}
      <Card className="shadow">
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-3">Memuat riwayat pencarian...</p>
            </div>
          ) : history.length === 0 ? (
            <Alert variant="info" className="text-center">
              <i className="fas fa-search fa-2x mb-3"></i>
              <h5>Belum ada riwayat pencarian</h5>
              <p>Mulai pencarian untuk melihat riwayat di sini</p>
              <Button 
                variant="primary" 
                onClick={() => navigate('/vendor')}
              >
                Cari Rekanan
              </Button>
            </Alert>
          ) : (
            <>
              <Table hover responsive>
                <thead>
                  <tr>
                    <th>Jenis</th>
                    <th>Kata Kunci</th>
                    <th>Hasil</th>
                    <th>LPSE</th>
                    <th>Waktu</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td>{getTypeBadge(item.search_type)}</td>
                      <td>
                        <div className="text-truncate" style={{ maxWidth: '200px' }}>
                          {item.query?.keyword || item.query?.nama_paket || '-'}
                        </div>
                      </td>
                      <td>
                        <Badge bg={item.result_count > 0 ? 'success' : 'secondary'}>
                          {item.result_count} hasil
                        </Badge>
                      </td>
                      <td>
                        {item.lpse_code ? (
                          <Badge bg="info">{item.lpse_code}</Badge>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        <span title={format(new Date(item.created_at), 'PPpp', { locale: id })}>
                          {formatDistanceToNow(new Date(item.created_at), { 
                            addSuffix: true,
                            locale: id 
                          })}
                        </span>
                      </td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          className="me-2"
                          onClick={() => replaySearch(item)}
                        >
                          <i className="fas fa-redo"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => deleteHistory(item.id)}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="d-flex justify-content-center">
                  <Pagination>
                    <Pagination.First 
                      onClick={() => fetchHistory(1)}
                      disabled={pagination.page === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => fetchHistory(pagination.page - 1)}
                      disabled={pagination.page === 1}
                    />
                    
                    {[...Array(Math.min(5, pagination.pages))].map((_, idx) => {
                      const pageNum = Math.max(1, Math.min(
                        pagination.pages - 4,
                        pagination.page - 2
                      )) + idx;
                      
                      if (pageNum > 0 && pageNum <= pagination.pages) {
                        return (
                          <Pagination.Item
                            key={pageNum}
                            active={pageNum === pagination.page}
                            onClick={() => fetchHistory(pageNum)}
                          >
                            {pageNum}
                          </Pagination.Item>
                        );
                      }
                      return null;
                    })}
                    
                    <Pagination.Next 
                      onClick={() => fetchHistory(pagination.page + 1)}
                      disabled={pagination.page === pagination.pages}
                    />
                    <Pagination.Last 
                      onClick={() => fetchHistory(pagination.pages)}
                      disabled={pagination.page === pagination.pages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default HistoryPage;