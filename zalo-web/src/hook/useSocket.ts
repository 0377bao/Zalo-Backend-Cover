import { useEffect } from 'react';
import { socketNotification } from 'config/socketNotification';

export function useSocketRegister(userId: string | number | undefined) {
  useEffect(() => {
    if (!userId) return;

    socketNotification.connect();

    // Sau khi kết nối, mới đăng ký userId
    socketNotification.on('connect', () => {
      socketNotification.emit('register', userId);
      console.log('✅ Socket connected & registered:', userId);
    });

    return () => {
      socketNotification.disconnect();
      console.log('🛑 Socket disconnected for user:', userId);
    };
  }, [userId]);
}
