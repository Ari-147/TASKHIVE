import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:8000';

export const initializeSocket = () => {
  return io(SOCKET_URL);
};

export const joinRoom = (socket, room) => {
  if (socket) {
    socket.emit('join_room', { room });
  }
};

export const leaveRoom = (socket, room) => {
  if (socket) {
    socket.emit('leave_room', { room });
  }
};

export const sendMessage = (socket, message, room) => {
  if (socket) {
    socket.emit('send_message', { message, room });
  }
};

export const onReceiveMessage = (socket, callback) => {
  if (socket) {
    socket.on('receive_message', callback);
  }
};