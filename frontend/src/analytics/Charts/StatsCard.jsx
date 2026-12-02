// src/analytics/StatsCard.jsx
import React from 'react';
import { Card } from 'react-bootstrap';

const StatsCard = ({ title, value, icon, color, change, subtitle }) => {
  // Define color styles
  const getColorStyle = () => {
    const colorMap = {
      primary: {
        bg: 'bg-primary',
        text: 'text-white'
      },
      success: {
        bg: 'bg-success',
        text: 'text-white'
      },
      info: {
        bg: 'bg-info',
        text: 'text-white'
      },
      warning: {
        bg: 'bg-warning',
        text: 'text-dark'
      },
      danger: {
        bg: 'bg-danger',
        text: 'text-white'
      },
      purple: {
        bg: 'bg-purple',
        text: 'text-white'
      },
      default: {
        bg: 'bg-light',
        text: 'text-dark'
      }
    };

    return colorMap[color] || colorMap.default;
  };

  const colorStyle = getColorStyle();

  return (
    <Card className={`shadow-sm h-100 border-0 ${colorStyle.bg} ${colorStyle.text}`}>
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
              {change.startsWith('+') ? (
                <>
                  <i className="fas fa-arrow-up me-1"></i>
                  {change}
                </>
              ) : change.startsWith('-') ? (
                <>
                  <i className="fas fa-arrow-down me-1"></i>
                  {change}
                </>
              ) : (
                <>{change}</>
              )}
            </span>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default StatsCard;