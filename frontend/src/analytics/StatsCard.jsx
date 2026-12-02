// src/analytics/StatsCard.jsx
import React from 'react';
import { Card } from 'react-bootstrap';

const StatsCard = ({ title, value, icon, color, change, subtitle }) => {
  const colorClasses = {
    primary: 'bg-primary text-white',
    success: 'bg-success text-white',
    info: 'bg-info text-white',
    warning: 'bg-warning text-white',
    danger: 'bg-danger text-white',
    purple: 'bg-purple text-white',
  };

  return (
    <Card className={`shadow-sm h-100 border-0 ${colorClasses[color] || 'bg-primary text-white'}`}>
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h6 className="mb-2">{title}</h6>
            <h2 className="fw-bold mb-0">{value}</h2>
            {subtitle && (
              <p className="mb-0 opacity-75 small">{subtitle}</p>
            )}
          </div>
          <div className="icon-wrapper">
            <i className={`${icon} fa-2x opacity-75`}></i>
          </div>
        </div>
        {change && (
          <div className="mt-auto pt-3">
            <span className="small">
              <i className={`fas fa-arrow-${change.startsWith('-') ? 'down' : 'up'} me-1`}></i>
              {change}
            </span>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default StatsCard;