// src/components/common/FloatingActionButton.jsx
import React, { useState } from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const FloatingActionButton = () => {
  const [showMenu, setShowMenu] = useState(false);
  const { user } = useAuth();

  const fabItems = [
    {
      icon: 'fas fa-building',
      label: 'Cari Vendor',
      link: '/vendor',
      color: 'primary'
    },
    {
      icon: 'fas fa-box',
      label: 'Cari Paket',
      link: '/package',
      color: 'success'
    },
    {
      icon: 'fas fa-download',
      label: 'Export Data',
      action: () => {
        const exportBtn = document.querySelector('.btn-outline-success[title*="Export"]');
        if (exportBtn) exportBtn.click();
      },
      color: 'info',
      condition: () => {
        const results = document.querySelectorAll('.search-results tbody tr');
        return results.length > 0;
      }
    },
    {
      icon: 'fas fa-chart-line',
      label: 'Dashboard',
      link: '/dashboard',
      color: 'warning',
      condition: () => user
    },
    {
      icon: 'fas fa-question-circle',
      label: 'Bantuan',
      link: '/help',
      color: 'light',
      textColor: 'dark'
    }
  ];

  const filteredItems = fabItems.filter(item => {
    if (item.condition) {
      return item.condition();
    }
    return true;
  });

  if (filteredItems.length === 0) return null;

  return (
    <div className="fab-container">
      {showMenu && (
        <div className="fab-menu mb-2">
          {filteredItems.slice(1).map((item, index) => (
            <div 
              key={index} 
              className="fab-menu-item mb-1"
              style={{ 
                animation: `fadeIn 0.3s ease ${index * 0.1}s both`,
                position: 'relative'
              }}
            >
              <OverlayTrigger
                placement="left"
                overlay={
                  <Tooltip id={`tooltip-${index}`}>
                    {item.label}
                  </Tooltip>
                }
              >
                {item.link ? (
                  <Link to={item.link}>
                    <Button
                      variant={item.color}
                      className={`fab-button ${item.textColor ? `text-${item.textColor}` : ''}`}
                      style={{ 
                        width: '50px', 
                        height: '50px',
                        backgroundColor: `var(--bs-${item.color})`,
                        borderColor: `var(--bs-${item.color})`
                      }}
                    >
                      <i className={item.icon}></i>
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant={item.color}
                    className={`fab-button ${item.textColor ? `text-${item.textColor}` : ''}`}
                    onClick={item.action}
                    style={{ 
                      width: '50px', 
                      height: '50px',
                      backgroundColor: `var(--bs-${item.color})`,
                      borderColor: `var(--bs-${item.color})`
                    }}
                  >
                    <i className={item.icon}></i>
                  </Button>
                )}
              </OverlayTrigger>
            </div>
          ))}
        </div>
      )}

      <OverlayTrigger
        placement="left"
        overlay={
          <Tooltip id="fab-main-tooltip">
            {showMenu ? 'Tutup Menu' : 'Menu Cepat'}
          </Tooltip>
        }
      >
        <Button
          variant="primary"
          className="fab-button"
          onClick={() => setShowMenu(!showMenu)}
          style={{
            backgroundColor: showMenu ? '#dc3545' : '#0d6efd',
            borderColor: showMenu ? '#dc3545' : '#0d6efd'
          }}
        >
          <i className={`fas ${showMenu ? 'fa-times' : 'fa-bars'}`}></i>
        </Button>
      </OverlayTrigger>
    </div>
  );
};

export default FloatingActionButton;