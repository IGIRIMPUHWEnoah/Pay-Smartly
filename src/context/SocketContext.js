import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const BACKEND_URL = 'http://10.12.75.169:8690'; // Updated to match your local IP for tablet access

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [cardStatus, setCardStatus] = useState(null);
  const [cardBalance, setCardBalance] = useState(null);
  const [transactionUpdate, setTransactionUpdate] = useState(null);

  useEffect(() => {
    const newSocket = io(BACKEND_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to socket server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from socket server');
      setIsConnected(false);
    });

    // Listen for events
    newSocket.on('card-status', (data) => {
      console.log('Card status received via socket:', data);
      setCardStatus(data);
    });

    newSocket.on('card-balance', (data) => {
      console.log('Card balance received via socket:', data);
      setCardBalance(data);
    });

    newSocket.on('transaction-update', (data) => {
      console.log('Transaction update received via socket:', data);
      setTransactionUpdate(data);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Expose context values
  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        cardStatus,
        cardBalance,
        transactionUpdate,
        BACKEND_URL,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
