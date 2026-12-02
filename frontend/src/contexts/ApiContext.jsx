import React, { createContext, useState, useContext, useCallback } from 'react';

const ApiContext = createContext({});

export const useApi = () => useContext(ApiContext);

export const ApiProvider = ({ children }) => {
  const [backendStatus, setBackendStatus] = useState('checking');

  const checkBackendConnection = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/health');
      if (response.ok) {
        setBackendStatus('connected');
        return { connected: true };
      } else {
        setBackendStatus('error');
        return { connected: false };
      }
    } catch (error) {
      setBackendStatus('error');
      return { connected: false, error: error.message };
    }
  }, []);

  const value = {
    backendStatus,
    checkBackendConnection
  };

  return (
    <ApiContext.Provider value={value}>
      {children}
    </ApiContext.Provider>
  );
};