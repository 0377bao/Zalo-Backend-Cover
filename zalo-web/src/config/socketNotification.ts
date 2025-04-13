import { io, Socket } from 'socket.io-client';

const URL = 'http://localhost:3004'; // Đổi sang URL backend của bạn
export const socketNotification: Socket = io(URL, {
  autoConnect: false,
});