import React, { useEffect, useState } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { useNotification } from '../../contexts/NotificationContext';

const NotificationToast = () => {
  const { notifications, removeNotification } = useNotification();
  const [show, setShow] = useState(true);

  const getVariant = (type) => {
    switch (type) {
      case 'success': return 'bg-success';
      case 'error': return 'bg-danger';
      case 'warning': return 'bg-warning';
      case 'info': 
      default: return 'bg-info';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return 'fas fa-check-circle';
      case 'error': return 'fas fa-exclamation-circle';
      case 'warning': return 'fas fa-exclamation-triangle';
      case 'info': 
      default: return 'fas fa-info-circle';
    }
  };

  return (
    <ToastContainer position="top-end" className="p-3" style={{ zIndex: 1056 }}>
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          onClose={() => removeNotification(notification.id)}
          show={true}
          delay={5000}
          autohide
          className={`${getVariant(notification.type)} text-white`}
        >
          <Toast.Header className={`${getVariant(notification.type)} text-white`}>
            <i className={`${getIcon(notification.type)} me-2`}></i>
            <strong className="me-auto">
              {notification.type === 'success' ? 'Success' :
               notification.type === 'error' ? 'Error' :
               notification.type === 'warning' ? 'Warning' : 'Info'}
            </strong>
            <small>{notification.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
          </Toast.Header>
          <Toast.Body>{notification.message}</Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
};

export default NotificationToast;