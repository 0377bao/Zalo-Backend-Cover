// config/socketNotification.ts
import { io, Socket } from 'socket.io-client';


let socket: Socket;

export const socketNotification = {
  connect: () => {
    if (!socket || !socket.connected) {
      socket = io(process.env.REACT_APP_HTTP_SOCKET, {
        transports: ['websocket'],
      });
    }
  },
  emit: (...args: [event: string, ...data: any[]]) => {
    if (socket) socket.emit(...args);
  },
  on: (event: string, listener: (...args: any[]) => void) => {
    if (socket) socket.on(event, listener);
  },
  off: (event: string, listener?: (...args: any[]) => void) => {
    if (socket) socket.off(event, listener);
  },
  disconnect: () => {
    if (socket) socket.disconnect();
  },
};
