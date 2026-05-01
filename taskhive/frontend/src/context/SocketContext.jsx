import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8000';

const SocketContext = createContext();

export function useSocket() {
  return useContext(SocketContext);
}

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const token = localStorage.getItem('token');
      const newSocket = io(SOCKET_URL, {
        auth: { token }
      });
      
      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [isAuthenticated]);

  // Helper function to generate consistent room name
  const getChatRoom = useCallback((userId) => {
    if (!user) return null;
    const smallerId = Math.min(user.id, userId);
    const largerId = Math.max(user.id, userId);
    return `chat_${smallerId}_${largerId}`;
  }, [user]);

  // Join a chat room with another user
  const joinChatRoom = useCallback((userId) => {
    if (!socket || !user) return;
    socket.emit('join_room', { user_id: userId });
  }, [socket, user]);

  // Leave a chat room
  const leaveChatRoom = useCallback((userId) => {
    if (!socket || !user) return;
    socket.emit('leave_room', { user_id: userId });
  }, [socket, user]);

  // Send a message to another user
  const sendMessage = useCallback((receiverId, content) => {
    if (!socket || !user) return;
    socket.emit('send_message', {
      receiver_id: receiverId,
      content: content
    });
  }, [socket, user]);

  // Get message history with another user
  const getMessages = useCallback((userId) => {
    if (!socket) return;
    socket.emit('get_messages', { user_id: userId });
  }, [socket]);

  // Register a callback for incoming messages
  const onMessageReceived = useCallback((callback) => {
    if (!socket) return () => {};
    socket.on('receive_message', callback);
    return () => {
      socket.off('receive_message', callback);
    };
  }, [socket]);

  // Register a callback for message history
  const onMessagesHistory = useCallback((callback) => {
    if (!socket) return () => {};
    socket.on('messages_history', callback);
    return () => {
      socket.off('messages_history', callback);
    };
  }, [socket]);

  const value = {
    socket,
    user,
    getChatRoom,
    joinChatRoom,
    leaveChatRoom,
    sendMessage,
    getMessages,
    onMessageReceived,
    onMessagesHistory
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}