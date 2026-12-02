// src/components/common/ToastNotification.jsx
import React, { useState, useEffect } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';

const ToastNotification = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleShowToast = (event) => {
      const { message, type = 'info', duration = 5000 } = event.detail;
      
      const newToast = {
        id: Date.now(),
        message,
        type,
        duration,
        show: true
      };
      
      setToasts(prev => [...prev, newToast]);
      
      // Auto remove after duration
      setTimeout(() => {
        removeToast(newToast.id);
      }, duration);
    };
    
    window.addEventListener('showToast', handleShowToast);
    
    return () => {
      window.removeEventListener('showToast', handleShowToast);
    };
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const getVariant = (type) => {
    switch (type) {
      case 'success': return 'success';
      case 'error': return 'danger';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return 'bi-check-circle';
      case 'error': return 'bi-exclamation-circle';
      case 'warning': return 'bi-exclamation-triangle';
      default: return 'bi-info-circle';
    }
  };

  return (
    <ToastContainer position="top-end" className="p-3" style={{ zIndex: 1060 }}>
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          show={toast.show}
          onClose={() => removeToast(toast.id)}
          bg={getVariant(toast.type)}
          delay={toast.duration}
          autohide
        >
          <Toast.Header>
            <i className={`bi ${getIcon(toast.type)} me-2`}></i>
            <strong className="me-auto">
              {toast.type === 'success' ? 'Success' : 
               toast.type === 'error' ? 'Error' : 
               toast.type === 'warning' ? 'Warning' : 'Info'}
            </strong>
            <small>{new Date(toast.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
          </Toast.Header>
          <Toast.Body className={toast.type === 'success' || toast.type === 'info' ? 'text-white' : ''}>
            {toast.message}
          </Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
};

export default ToastNotification;