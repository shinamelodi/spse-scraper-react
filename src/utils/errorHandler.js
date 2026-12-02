export class AppError extends Error {
  constructor(message, type = 'network', code = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
  
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      type: this.type,
      code: this.code,
      timestamp: this.timestamp,
      details: this.details
    };
  }
}

export const handleApiError = (error) => {
  console.error('API Error:', error);
  
  if (error.response) {
    // Server responded with error
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return new AppError(
          data?.message || 'Permintaan tidak valid',
          'validation',
          400,
          data
        );
        
      case 401:
        return new AppError(
          'Autentikasi diperlukan',
          'auth',
          401
        );
        
      case 403:
        return new AppError(
          'Akses ditolak',
          'auth',
          403
        );
        
      case 404:
        return new AppError(
          'Data tidak ditemukan',
          'not_found',
          404
        );
        
      case 429:
        return new AppError(
          'Terlalu banyak permintaan. Coba lagi nanti.',
          'rate_limit',
          429,
          { retryAfter: error.response.headers['retry-after'] }
        );
        
      case 502:
      case 503:
      case 504:
        return new AppError(
          'Server sedang maintenance. Silakan coba lagi nanti.',
          'maintenance',
          status
        );
        
      default:
        return new AppError(
          data?.message || `Server error: ${status}`,
          'server',
          status,
          data
        );
    }
  } else if (error.request) {
    // Request dibuat tapi tidak ada response
    if (error.code === 'ECONNABORTED') {
      return new AppError(
        'Koneksi timeout. Periksa koneksi internet Anda.',
        'timeout',
        0
      );
    }
    
    return new AppError(
      'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      'network',
      0
    );
  } else {
    // Error lainnya
    return new AppError(
      error.message || 'Terjadi kesalahan tidak terduga',
      'unknown',
      500
    );
  }
};

export const isNetworkError = (error) => {
  return error.type === 'network' || error.type === 'timeout';
};

export const isValidationError = (error) => {
  return error.type === 'validation';
};

export const isAuthError = (error) => {
  return error.type === 'auth';
};

// Error boundary untuk React components
export const withErrorBoundary = (WrappedComponent, FallbackComponent) => {
  return class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, error: null };
    }
    
    static getDerivedStateFromError(error) {
      return { hasError: true, error };
    }
    
    componentDidCatch(error, errorInfo) {
      console.error('Component Error:', error, errorInfo);
      // Bisa dikirim ke error tracking service
    }
    
    render() {
      if (this.state.hasError) {
        return <FallbackComponent error={this.state.error} {...this.props} />;
      }
      
      return <WrappedComponent {...this.props} />;
    }
  };
};