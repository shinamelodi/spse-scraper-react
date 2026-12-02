// src/modules/checklist/components/ChecklistProgress.jsx
import React from 'react';
import { Card, ProgressBar } from 'react-bootstrap';

const ChecklistProgress = ({ statistics, darkMode }) => {
  const { done, notApplicable, pending, percentage } = statistics;

  return (
    <Card className={`mb-4 ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}>
      <Card.Body>
        <h6 className="fw-bold mb-3">
          <i className="fas fa-chart-pie me-2 text-primary"></i>
          Ringkasan Progress
        </h6>
        
        <div className="mb-3">
          <div className="d-flex justify-content-between mb-1">
            <span className="small">Progress Keseluruhan</span>
            <span className="small fw-bold">{percentage}%</span>
          </div>
          <ProgressBar>
            <ProgressBar 
              variant="success" 
              now={percentage} 
              key={1}
              label={`${percentage}%`}
            />
          </ProgressBar>
        </div>

        <div className="row g-2 text-center">
          <div className="col-4">
            <div className={`p-2 rounded-3 ${darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}`}>
              <div className="h5 mb-0 text-success fw-bold">{done}</div>
              <div className="small text-muted">Selesai</div>
            </div>
          </div>
          <div className="col-4">
            <div className={`p-2 rounded-3 ${darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}`}>
              <div className="h5 mb-0 text-warning fw-bold">{pending}</div>
              <div className="small text-muted">Belum</div>
            </div>
          </div>
          <div className="col-4">
            <div className={`p-2 rounded-3 ${darkMode ? 'bg-secondary bg-opacity-25' : 'bg-light'}`}>
              <div className="h5 mb-0 text-secondary fw-bold">{notApplicable}</div>
              <div className="small text-muted">Tidak Relevan</div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2 border-top">
          <div className="d-flex justify-content-between align-items-center small">
            <span className="text-muted">
              <i className="fas fa-check-circle text-success me-1"></i>
              Selesai: {done}
            </span>
            <span className="text-muted">
              <i className="fas fa-clock text-warning me-1"></i>
              Tertunda: {pending}
            </span>
            <span className="text-muted">
              <i className="fas fa-ban text-secondary me-1"></i>
              N/A: {notApplicable}
            </span>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ChecklistProgress;