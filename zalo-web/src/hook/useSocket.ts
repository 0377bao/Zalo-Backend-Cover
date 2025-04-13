// useSocket.ts hoặc ngay trong App.tsx / AuthContext.tsx
import { useEffect } from 'react';
import { socketNotification } from 'config/socketNotification';

export function useSocketRegister(userId: number | undefined | null) {
  useEffect(() => {
    if (userId) {
        socketNotification.connect();
        socketNotification.emit('register', userId);
        console.log("ket noi socket thanh cong :" ,userId)
      return () => {
        socketNotification.disconnect();
      };
    }
  }, [userId]);
}
