// contexts/WebSocketContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const WebSocketContext = createContext();

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('search_completed', (data) => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: 'success',
        message: `Pencarian ${data.query} selesai`,
        data
      }]);
    });

    return () => newSocket.close();
  }, []);

  return (
    <WebSocketContext.Provider value={{ socket, notifications }}>
      {children}
    </WebSocketContext.Provider>
  );
};