import React from 'react';
import { Card } from 'react-bootstrap';
import PropTypes from 'prop-types';

const StatsCard = ({ 
  title, 
  value, 
  icon, 
  variant = 'primary', 
  subtitle,
  loading = false 
}) => {
  const variantColors = {
    primary: 'bg-primary text-white',
    secondary: 'bg-secondary text-white',
    success: 'bg-success text-white',
    danger: 'bg-danger text-white',
    warning: 'bg-warning text-white',
    info: 'bg-info text-white',
    light: 'bg-light text-dark',
    dark: 'bg-dark text-white'
  };

  return (
    <Card className={`shadow-sm border-0 ${variantColors[variant]}`}>
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h6 className="card-subtitle mb-2 opacity-75">
              {title}
            </h6>
            <h3 className="card-title mb-0">
              {loading ? (
                <span className="placeholder col-6"></span>
              ) : (
                value
              )}
            </h3>
            {subtitle && (
              <small className="opacity-75">{subtitle}</small>
            )}
          </div>
          {icon && (
            <div className="display-4 opacity-50">
              <i className={`fas fa-${icon}`}></i>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

StatsCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  icon: PropTypes.string,
  variant: PropTypes.string,
  subtitle: PropTypes.string,
  loading: PropTypes.bool
};

export default StatsCard;