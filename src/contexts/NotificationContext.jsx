import React, { createContext, useState, useContext, useCallback } from 'react';

// Create context
const NotificationContext = createContext(null);

// Custom hook to use notification context
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

// Notification Provider Component
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  // Show notification - supports (message, type, duration) or ({ message, type, duration })
  const showNotification = useCallback((messageOrObj, type = 'info', duration = 5000) => {
    const isObj = messageOrObj && typeof messageOrObj === 'object';
    const message = isObj ? (messageOrObj.message || '') : messageOrObj;
    const finalType = isObj ? (messageOrObj.type || type) : type;
    const finalDuration = isObj ? (messageOrObj.duration || duration) : duration;

    const id = Date.now() + Math.random();
    const newNotification = {
      id,
      message,
      type: finalType,
      timestamp: new Date()
    };

    setNotifications(prev => [...prev, newNotification]);

    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, finalDuration);
  }, []);

  // Convenience methods
  const showInfo = useCallback((message, duration = 5000) => {
    showNotification(message, 'info', duration);
  }, [showNotification]);

  const showSuccess = useCallback((message, duration = 5000) => {
    showNotification(message, 'success', duration);
  }, [showNotification]);

  const showError = useCallback((message, duration = 5000) => {
    showNotification(message, 'error', duration);
  }, [showNotification]);

  const showWarning = useCallback((message, duration = 5000) => {
    showNotification(message, 'warning', duration);
  }, [showNotification]);

  // Alias untuk kompatibilitas
  const addNotification = useCallback((message, type = 'info') => {
    showNotification(message, type);
  }, [showNotification]);

  // Remove notification
  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Clear all notifications
  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Context value
  const value = {
    notifications,
    showNotification,
    addNotification,
    showInfo,
    showSuccess,
    showError,
    showWarning,
    removeNotification,
    clearNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;