// src/components/common/BackendStatus.jsx
import React from 'react';
import { Alert, Badge, Spinner } from 'react-bootstrap';

const BackendStatus = React.memo(({ status, info }) => {
  if (status === 'checking') {
    return (
      <Alert variant="info" className="m-3">
        <div className="d-flex align-items-center">
          <Spinner animation="border" size="sm" className="me-2" />
          <span>Checking backend connection...</span>
        </div>
      </Alert>
    );
  }

  if (status === 'connected') {
    return (
      <Alert variant="success" className="m-3">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <i className="fas fa-check-circle me-2"></i>
            <strong>Backend Connected</strong>
            <div className="small mt-1">
              Version: {info?.version || '9.0'}
              {info?.lpse_count && ` • ${info.lpse_count} LPSE`}
              {info?.supported_years && ` • Years: ${info.supported_years.join(', ')}`}
            </div>
          </div>
          <Badge bg="light" text="dark">
            <i className="fas fa-server me-1"></i>
            localhost:5000
          </Badge>
        </div>
      </Alert>
    );
  }

  if (status === 'error') {
    return (
      <Alert variant="danger" className="m-3">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <i className="fas fa-exclamation-triangle me-2"></i>
            <strong>Backend Connection Failed</strong>
            <div className="small mt-1">
              Please ensure Python backend is running on port 5000
              <code className="d-block mt-1 bg-light p-2 rounded">
                python app.py
              </code>
            </div>
          </div>
          <Badge bg="danger">
            <i className="fas fa-unlink me-1"></i>
            Disconnected
          </Badge>
        </div>
      </Alert>
    );
  }

  return null;
});

BackendStatus.displayName = 'BackendStatus';

export default BackendStatus;