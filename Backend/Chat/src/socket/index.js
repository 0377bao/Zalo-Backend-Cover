const users = {}; // userId -> socket.id mapping

const initSocket = (io) => {
    io.on('connection', (socket) => {
        console.log('🟢 New socket connected:', socket.id);
      
        // Lưu thông tin người dùng khi họ đăng nhập vào hệ thống
        socket.on('register', (userId) => {
          users[userId] = socket.id;
          console.log(`User ${userId} registered with socket ${socket.id}`);
        });
      
        // Gửi tin nhắn từ người A đến người B
        socket.on('private message', ({ toUserId, fromUserId, message }) => {
          const targetSocketId = users[toUserId];
          if (targetSocketId) {
            io.to(targetSocketId).emit('private message', {
              fromUserId,
              message
            });
          }
        });
      
        socket.on('disconnect', () => {
          console.log('🔴 Socket disconnected:', socket.id);
          // Xóa user nào đang dùng socket này
          for (let userId in users) {
            if (users[userId] === socket.id) {
              delete users[userId];
              break;
            }
          }
        });
    });
}

module.exports = initSocket