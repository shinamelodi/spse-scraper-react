import React, { Component } from 'react';
import { Alert, Button, Container } from 'react-bootstrap';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to console
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // You can also log to an external service here
    // logErrorToService(error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container className="py-5">
          <Alert variant="danger" className="shadow">
            <Alert.Heading>
              <i className="fas fa-exclamation-triangle me-2"></i>
              Terjadi Kesalahan
            </Alert.Heading>
            <p>
              Maaf, terjadi kesalahan dalam aplikasi. Silakan coba lagi.
            </p>
            <hr />
            <div className="mb-3">
              <p className="mb-1">
                <strong>Error:</strong> {this.state.error?.toString() || 'Unknown error'}
              </p>
              {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                <details className="small mt-3">
                  <summary>Detail Error (Development)</summary>
                  <pre className="mt-2 p-3 bg-dark text-light rounded" style={{ fontSize: '12px' }}>
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>
            <div className="d-flex gap-2">
              <Button variant="primary" onClick={this.handleReload}>
                <i className="fas fa-redo me-1"></i>
                Muat Ulang Halaman
              </Button>
              <Button variant="outline-secondary" onClick={this.handleGoHome}>
                <i className="fas fa-home me-1"></i>
                Kembali ke Home
              </Button>
            </div>
          </Alert>
          
          {/* Fallback UI */}
          <div className="mt-5 text-center">
            <h4 className="mb-3">SPSE Scraper v9.0</h4>
            <p className="text-muted">
              Aplikasi pencarian tender dan rekanan SPSE
            </p>
            <div className="mt-4">
              <Button 
                variant="outline-primary" 
                onClick={() => window.open('http://localhost:5000/health', '_blank')}
              >
                <i className="fas fa-server me-1"></i>
                Cek Status Backend
              </Button>
            </div>
          </div>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;