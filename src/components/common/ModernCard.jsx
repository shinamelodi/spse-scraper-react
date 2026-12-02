// components/common/ModernCard.jsx
import React from 'react';
import './ModernCard.css';

const ModernCard = ({ children, title, icon, className, onClick }) => {
  return (
    <div className={`modern-card ${className || ''}`} onClick={onClick}>
      {icon && <div className="card-icon">{icon}</div>}
      {title && <h3 className="card-title">{title}</h3>}
      <div className="card-content">{children}</div>
    </div>
  );
};

export default ModernCard;