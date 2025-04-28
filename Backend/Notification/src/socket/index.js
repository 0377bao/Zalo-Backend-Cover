const users = {}; // userId -> socket.id mapping
const dotenv = require("dotenv");
const axios = require("axios");
dotenv.config();
const USER_SERVICE = process.env.USER_SERVICE;
const CHAT_SERVICE = process.env.CHAT_SERVICE;

const initSocket = (io) => {
    io.on('connection', (socket) => {
        console.log('New socket connected:', socket.id);
        // PHẦN FRIEND
        // Lưu thông tin người dùng khi họ đăng nhập vào hệ thống
        socket.on('register', async (userId) => {
          users[userId] = socket.id;
          console.log(`User ${userId} registered with socket ${socket.id}`);
          try {
            const response = await axios.get(`${CHAT_SERVICE}chat/getId-group-chat/${userId}`);
            const chatList = response.data.data;
            chatList.forEach(room => {
              socket.join(room)
            });
          } catch (error) {
            console.error(`Error userID: ${userId} join room socket. Err: ${error}`);
          }
        });

        socket.on("leave room", (chatID) => {
          socket.leave(chatID);
          console.log(`Socket ${socket.id} has left room ${chatID}`);
        });
      
        // Gửi lời mời kết bạn
        socket.on('send friend request', async ({ senderID, receiverID }) => {
          const targetSocketId = users[receiverID];
          try {
            const response = await axios.get(`${USER_SERVICE}user/getDetailUser/${senderID}`);
            if (response.data.data && targetSocketId) {
              io.to(targetSocketId).emit('friend request received', { sender: response.data.data });
            } else {
              console.log(`Friend request from ${senderID} to ${receiverID} saved for later.`);
            }
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("send friend request fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("send friend request fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        
        // Chấp nhận lời mời kết bạn
        socket.on('accept friend request', async ({ senderID, receiverID }) => {
          const targetSocketId = users[senderID];
          try {
            const responseSender = await axios.get(`${USER_SERVICE}user/getDetailUser/${senderID}`);
            const responseReceiver = await axios.get(`${USER_SERVICE}user/getDetailUser/${receiverID}`);
            if (responseSender.data.data && responseReceiver.data.data && targetSocketId) {
              //them group chat
              const dataGroupChat = await axios.post(`${CHAT_SERVICE}chat/create-group-chat`, {
                member: [responseSender.data.data.phone, responseReceiver.data.data.phone]
              });
              await axios.post(`${CHAT_SERVICE}userEffectChat/create-usereffect-chat`, {
                chatID: dataGroupChat.data.newChat.chatID,
                phone: responseSender.data.data.phone
              });
              await axios.post(`${CHAT_SERVICE}userEffectChat/create-usereffect-chat`, {
                chatID: dataGroupChat.data.newChat.chatID,
                phone: responseReceiver.data.data.phone
              });
              // Thông báo cho người gửi lời mời biết rằng đã được chấp nhận
              io.to(targetSocketId).emit(`Your friend request is accepted`, {
                // Người mà bạn gửi lời mời kết bạn
                receiver: responseReceiver.data.data
               });
            } else {
              console.log(`not found sender or receiver`);
            }
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("accept friend request fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("accept friend request fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Từ chối lời mời kết bạn
        socket.on('declined friend request', async ({ senderID, receiverID }) => {
          const targetSocketId = users[senderID];
          try {
            // const responseSender = await axios.get(`${USER_SERVICE}user/getDetailUser/${senderID}`);
            const responseReceiver = await axios.get(`${USER_SERVICE}user/getDetailUser/${receiverID}`);
            if (responseReceiver.data.data && targetSocketId) {
              // Thông báo cho người gửi lời mời biết rằng đã bị từ chối
              io.to(targetSocketId).emit(`Your friend request is declined`, {
                // Người mà bạn gửi lời mời kết bạn
                receiver: responseReceiver.data.data
               });
            } else {
              console.log(`not found sender or receiver`);
            }
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("declined friend request fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("declined friend request fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Thu hồi lời mời kết bạn
        socket.on('cancel friend request', async ({ senderID, receiverID }) => {
          const targetSocketId = users[receiverID];
          try {
            const responseSender = await axios.get(`${USER_SERVICE}user/getDetailUser/${senderID}`);
            // const responseReceiver = await axios.get(`${USER_SERVICE}user/getDetailUser/${receiverID}`);
            if (responseSender.data.data && targetSocketId) {
              // Thông báo cho người nhận biết rằng lời mời đã bị hủy
              io.to(targetSocketId).emit(`Your friend request is cancel`, {
                // Người mà bạn gửi lời mời kết bạn
                sender: responseSender.data.data
               });
            } else {
              console.log(`not found sender or receiver`);
            }
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("cancel friend request fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("cancel friend request fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        // PHẦN TIN NHẮN
        // Gửi tin nhắn
        socket.on('sent message', async ({ 
          userID, time, chatID, content, phoneSender, type, token, replyMessageID
         }) => {
          try {
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time, chatID, content, phoneSender, type, replyMessageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            let responseFindMessage;
            if(replyMessageID) {
              responseFindMessage = await axios.post(
                `${CHAT_SERVICE}message/get-message/${userID}`,
                {
                  phoneSender, messageID: replyMessageID
                },
                {
                  headers: {
                    Token: `Beare ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
            }
            io.to(chatID).emit("There's an incoming message", {
              time, chatID, content, phoneSender: sender.data.data, type, messageID: responseCreateMessage.data.newMessage.messageID,
              replyMessageID: responseFindMessage?.data
            });
            
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("sent message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("sent message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Thu hồi tin nhắn
        socket.on('revoke message', async ({ 
          userID, chatID, phoneSender, messageID, token
         }) => {
          try {
            const responseRevokeMessage = await axios.post(
              `${CHAT_SERVICE}message/revoke-message/${userID}`,
              {
                chatID, phoneSender, messageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            io.to(chatID).emit("Has message been revoked", {
              chatID, phoneRevoke: sender.data.data, messageRevoke: responseRevokeMessage.data.updatedMessage
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("revoke message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("revoke message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Ghim tin nhắn
        socket.on('pin message', async ({ 
          userID, chatID, phoneSender, messageID, token
         }) => {
          try {
            const responsePinMessage = await axios.post(
              `${CHAT_SERVICE}message/pin-message/${userID}`,
              {
                chatID, phoneSender, messageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time: new Date().toISOString(), chatID,
                content: `${sender.data.data.name} đã ghim một tin nhắn "${responsePinMessage.data.updatedMessage.content}"`,
                phoneSender, type: "notify"
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const phoneSenderMessage = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${responsePinMessage.data.updatedMessage.phoneSender}`);
            responsePinMessage.data.updatedMessage.phoneSender = phoneSenderMessage.data.data;
            responseCreateMessage.data.newMessage.phoneSender = sender.data.data;
            io.to(chatID).emit("Has message been pined", {
              chatID, messagePin: responsePinMessage.data.updatedMessage,
              messageNotifyPin:  responseCreateMessage.data.newMessage
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("pin message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("pin message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Hủy ghim tin nhắn
        socket.on('un pin message', async ({ 
          userID, chatID, phoneSender, messageID, token
         }) => {
          try {
            const responseUnPinMessage = await axios.post(
              `${CHAT_SERVICE}message/unpin-message/${userID}`,
              {
                chatID, phoneSender, messageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time: new Date().toISOString(), chatID,
                content: `${sender.data.data.name} đã hủy ghim một tin nhắn "${responseUnPinMessage.data.updatedMessage.content}"`,
                phoneSender, type: "notify"
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const phoneSenderMessage = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${responseUnPinMessage.data.updatedMessage.phoneSender}`);
            responseUnPinMessage.data.updatedMessage.phoneSender = phoneSenderMessage.data.data;
            responseCreateMessage.data.newMessage.phoneSender = sender.data.data;
            io.to(chatID).emit("Message has been unpinned", {
              chatID, messageUnPin: responseUnPinMessage.data.updatedMessage,
              messageNotifyPin:  responseCreateMessage.data.newMessage
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("unpin message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("unpin message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Bày tỏ cảm xúc tin nhắn
        socket.on('react message', async ({ 
          userID, chatID, phoneSender, messageID, token
         }) => {
          try {
            const responseReactMessage = await axios.post(
              `${CHAT_SERVICE}message/react-message/${userID}`,
              {
                chatID, phoneSender, messageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            const reactPhoneMember = await Promise.all(responseReactMessage.data.updatedMessage.phoneMemberReact.map(async (itemMember) => {
              const result =  await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${itemMember}`);
              return result.data.data;
            }));
            responseReactMessage.data.updatedMessage.phoneMemberReact = reactPhoneMember;
            io.to(chatID).emit("Has message been reacted", {
              chatID, phoneSender: sender.data.data, message: responseReactMessage.data.updatedMessage,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("react message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("react message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Xóa tin nhắn
        socket.on('remove message', async ({ 
          userID, chatID, phoneSender, messageID, token
         }) => {
          try {
            const responseRemoveMessage = await axios.post(
              `${CHAT_SERVICE}message/remove-message/${userID}`,
              {
                chatID, phoneSender, messageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            socket.emit("Has message been removed", {
              chatID, phoneSender: sender.data.data, message: responseRemoveMessage.data.updatedMessage,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("remove message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("remove message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Thu hồi bày tỏ cảm xúc tin nhắn
        socket.on('un react message', async ({ 
          userID, chatID, phoneSender, messageID, token
         }) => {
          try {
            const responseReactMessage = await axios.post(
              `${CHAT_SERVICE}message/unreact-message/${userID}`,
              {
                chatID, phoneSender, messageID
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            io.to(chatID).emit("Has message been un reacted", {
              chatID, phoneSender: sender.data.data, message: responseReactMessage.data.updatedMessage,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("un react message fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("un react message fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //Cập nhật thời gian cuối cùng đọc
        socket.on('update time last read', async ({ 
          userID, chatID, phoneSender, timeLastRead, token
         }) => {
          try {
            const responseUpdateTimeLastRead = await axios.post(
              `${CHAT_SERVICE}userEffectChat/update-timeLastRead/${userID}`,
              {
                chatID, phoneSender, timeLastRead
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            socket.emit("update time last read successfully", {
              chatID, phoneSender: sender.data.data, userEffectChat: responseUpdateTimeLastRead.data.userEffectChat,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("update time last read fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("update time last read fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        // PHẦN GROUP
        // Tạo group
        socket.on('create group', async ({member, phoneLeader, avatar, nameChat}) => {
          try {
            const membersDetail = [];
            for (const memberItem of member) {
              const responseSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${memberItem}`);
              
              if (responseSender.data.status === "ERR") {
                socket.emit("create group fail", {
                  message: `Không tìm thấy người dùng với số điện thoại: ${memberItem}`,
                });
                return;
              }

              membersDetail.push(responseSender.data.data);
            }
            if(!nameChat) {
              nameChat = membersDetail.map(item => item.name).join(", ");
            }
            const dataGroupChat = await axios.post(`${CHAT_SERVICE}chat/create-group-chat`, {
              member, nameChat, typeChat: "group", phoneLeader, avatar
            });

            if(dataGroupChat.data.status != "OK") {
              socket.emit("create group fail", {
                message: dataGroupChat.data.message,
              });
              return;
            }

            member.forEach( async (item) => {
              const responseFindUser = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${item}`);
              const targetSocketId = users[responseFindUser.data.data.userID];
              await axios.post(`${CHAT_SERVICE}userEffectChat/create-usereffect-chat`, {
                chatID: dataGroupChat.data.newChat.chatID,
                phone: item
              });
              // Thông báo cho người được tham gia group vừa mới được tạo
              io.to(targetSocketId).emit(`you have joined the group`, {
                chat: {...dataGroupChat.data.newChat, member: membersDetail}
               });
            })
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("create group fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("create group fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Cập nhật avatar
        socket.on('update avatar group', async ({
          userID,
          token,
          chatID,
          avatar,
          phoneSender}) => {
          try {
            const responseUpdateAvatar = await axios.post(
              `${CHAT_SERVICE}chat/update-avatar-chat/${userID}`,
              {
                chatID, phoneSender, avatar
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            io.to(chatID).emit("avatar has been updated", {
              chatID, phoneSender: sender.data.data, chat: responseUpdateAvatar.data.chatUpdate,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("update avatar chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("update avatar chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Cập nhật name
        socket.on('update name group', async ({
          userID,
          token,
          chatID,
          name,
          phoneSender}) => {
          try {
            const responseUpdateName = await axios.post(
              `${CHAT_SERVICE}chat/update-name-chat/${userID}`,
              {
                chatID, phoneSender, name
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            io.to(chatID).emit("name chat has been updated", {
              chatID, phoneSender: sender.data.data, chat: responseUpdateName.data.chatUpdate,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("update name chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("update name chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Cập nhật background
        socket.on('update background group', async ({
          userID,
          token,
          chatID,
          background,
          phoneSender}) => {
          try {
            const responseUpdateBackground = await axios.post(
              `${CHAT_SERVICE}chat/update-background-chat/${userID}`,
              {
                chatID, phoneSender, background
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
            io.to(chatID).emit("background chat has been updated", {
              chatID, phoneSender: sender.data.data, chat: responseUpdateBackground.data.chatUpdate,
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("update background chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("update background chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Thêm thành viên vào group
        socket.on('add member to group chat', async ({ phoneSender, chatID, phoneMemberAdd, userID, token }) => {
          try {
            if(!phoneSender) socket.emit("add member fail", {message: "phoneSender is require"});
            if(!chatID) socket.emit("add member fail", {message: "chatID is require"});
            if(!phoneMemberAdd) socket.emit("add member fail", {message: "phoneMemberAdd is require"});
            if(!userID) socket.emit("add member fail", {message: "userID is require"});
            if(!token) socket.emit("add member fail", {message: "token is require"});
            const responseFindChat = await axios.get(
              `${CHAT_SERVICE}chat/get-group-chat-byID/${chatID}`
            );
            const chat = responseFindChat.data.chat;
            const responseFindUser = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneMemberAdd}`);
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            const userAdd = responseFindUser.data.data;
            const userSender = responseFindSender.data.data;
            if(chat.member.indexOf(phoneMemberAdd) != -1){
              socket.emit("add member fail", {
                message: "member already exists in member chat"
              })
              return;
            }
            if(chat.type == "public" || chat.phoneLeader == phoneSender) {
              const responseAddMember = await axios.post(
                `${CHAT_SERVICE}chat/add-member/${userID}`,
                {
                  chatID, phoneSender, phoneMemberAdd
                },
                {
                  headers: {
                    Token: `Beare ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
              const responseCreateMessage = await axios.post(
                `${CHAT_SERVICE}message/create-message/${userID}`,
                {
                  time: new Date().toISOString(), chatID,
                  content: `${userSender.name} đã thêm "${userAdd.name} vào nhóm"`,
                  phoneSender, type: "notify"
                },
                {
                  headers: {
                    Token: `Beare ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
              const newMessage = responseCreateMessage.data.newMessage;
              io.to(chatID).emit("There's an incoming message", {
                time: newMessage.time, chatID, content: newMessage.content, phoneSender: userSender, type: newMessage.type, messageID: newMessage.messageID,
                replyMessageID: newMessage.replyMessageID
              });
              const targetUserAdd = users[userAdd.userID];
              const responseGetMessage = await axios.post(
                `${CHAT_SERVICE}chat/get-message-chat/${userID}`,
                {
                  phoneSender,
                  chatID,
                  skipItem: 0
                },
                {
                  headers: {
                    Token: `Beare ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
              chat.listMessage = responseGetMessage.data.listChat;
              io.to(targetUserAdd).emit("you have been added to the group chat", {
                chat, phoneSender: userAdd
              })
            } else {
              const responseAddMemberApproval = await axios.post(
                `${CHAT_SERVICE}chat/add-member-approval/${userID}`,
                {
                  chatID, phoneSender, phoneMemberAdd
                },
                {
                  headers: {
                    Token: `Beare ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );
              const responseLeader = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${chat.phoneLeader}`);
              io.to(users[responseLeader.data.data.userID]).emit("There are member waiting to be approval", {
                chat, userAdd
              })
            }
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("add member fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("add member fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Phê duyệt thành viên
        socket.on('approval member to group chat', async ({ phoneSender, chatID, phoneApproval, userID, token }) => {
          try {
            if(!phoneSender) socket.emit("approval member to group chat fail", {message: "phoneSender is require"});
            if(!chatID) socket.emit("approval member to group chat fail", {message: "chatID is require"});
            if(!phoneApproval) socket.emit("approval member to group chat fail", {message: "phoneApproval is require"});
            if(!userID) socket.emit("approval member to group chat fail", {message: "userID is require"});
            if(!token) socket.emit("approval member to group chat fail", {message: "token is require"});
            const responseFindChat = await axios.get(
              `${CHAT_SERVICE}chat/get-group-chat-byID/${chatID}`
            );
            const chat = responseFindChat.data.chat;
            const responseFindUser = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneApproval}`);
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            const userApproval = responseFindUser.data.data;
            const userSender = responseFindSender.data.data;
            const responseApproval = await axios.post(
              `${CHAT_SERVICE}chat/approval-member/${userID}`,
              {
                chatID, phoneSender, phoneApproval
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time: new Date().toISOString(), chatID,
                content: `${userSender.name} đã phê duyệt "${userApproval.name} vào nhóm"`,
                phoneSender, type: "notify"
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const newMessage = responseCreateMessage.data.newMessage;
            io.to(chatID).emit("There's an incoming message", {
              time: newMessage.time, chatID, content: newMessage.content, phoneSender: userSender, type: newMessage.type, messageID: newMessage.messageID,
              replyMessageID: newMessage.replyMessageID
            });
            const targetUserApproval = users[userApproval.userID];
            const responseGetMessage = await axios.post(
              `${CHAT_SERVICE}chat/get-message-chat/${userID}`,
              {
                phoneSender,
                chatID,
                skipItem: 0
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            chat.listMessage = responseGetMessage.data.listChat;
            io.to(targetUserApproval).emit("you have been approved into the chat group", {
              chat, phoneSender: userAdd
            })
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("approval member to group chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("approval member to group chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Xóa thành viên
        socket.on('delete member to group chat', async ({ phoneSender, chatID, phoneDelete, userID, token }) => {
          try {
            if(!phoneSender) socket.emit("delete member to group chat fail", {message: "phoneSender is require"});
            if(!chatID) socket.emit("delete member to group chat fail", {message: "chatID is require"});
            if(!phoneDelete) socket.emit("delete member to group chat fail", {message: "phoneDelete is require"});
            if(!userID) socket.emit("delete member to group chat fail", {message: "userID is require"});
            if(!token) socket.emit("delete member to group chat fail", {message: "token is require"});
            const responseFindChat = await axios.get(
              `${CHAT_SERVICE}chat/get-group-chat-byID/${chatID}`
            );
            const chat = responseFindChat.data.chat;
            const responseFindUser = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneDelete}`);
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            const userDelete = responseFindUser.data.data;
            const userSender = responseFindSender.data.data;
            const responseDelete = await axios.post(
              `${CHAT_SERVICE}chat/delete-member/${userID}`,
              {
                chatID, phoneSender, phoneDelete
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time: new Date().toISOString(), chatID,
                content: `${userSender.name} đã xóa "${userDelete.name} ra khỏi nhóm"`,
                phoneSender, type: "notify"
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const newMessage = responseCreateMessage.data.newMessage;
            io.to(chatID).emit("There's an incoming message", {
              time: newMessage.time, chatID, content: newMessage.content, phoneSender: userSender, type: newMessage.type, messageID: newMessage.messageID,
              replyMessageID: newMessage.replyMessageID
            });
            const targetUserDelete = users[userDelete.userID];
            io.to(targetUserDelete).emit("you have been removed from the group", {
              chat, phoneSender: userSender
            })
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("delete member to group chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("delete member to group chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Rời khỏi cuộc trò chuyện
        socket.on('leave the chat', async ({ phoneSender, chatID, userID, token }) => {
          try {
            if(!phoneSender) socket.emit("leave the chat fail", {message: "phoneSender is require"});
            if(!chatID) socket.emit("leave the chat fail", {message: "chatID is require"});
            if(!userID) socket.emit("leave the chat fail", {message: "userID is require"});
            if(!token) socket.emit("leave the chat fail", {message: "token is require"});
            const responseFindChat = await axios.get(
              `${CHAT_SERVICE}chat/get-group-chat-byID/${chatID}`
            );
            const chat = responseFindChat.data.chat;
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            const userSender = responseFindSender.data.data;
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time: new Date().toISOString(), chatID,
                content: `${userSender.name} đã rời khỏi nhóm`,
                phoneSender, type: "notify"
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const responseLeave = await axios.post(
              `${CHAT_SERVICE}chat/leave-chat/${userID}`,
              {
                chatID, phoneSender
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            socket.leave(chatID);
            const newMessage = responseCreateMessage.data.newMessage;
            io.to(chatID).emit("There's an incoming message", {
              time: newMessage.time, chatID, content: newMessage.content, phoneSender: userSender, type: newMessage.type, messageID: newMessage.messageID,
              replyMessageID: newMessage.replyMessageID
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("leave the chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("leave the chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Chuyển quyền nhóm trưởng
        socket.on('switch permission leader', async ({ phoneSender, newPhoneLeader, chatID, userID, token }) => {
          try {
            if(!phoneSender) socket.emit("switch permission leader fail", {message: "phoneSender is require"});
            if(!chatID) socket.emit("switch permission leader fail", {message: "chatID is require"});
            if(!userID) socket.emit("switch permission leader fail", {message: "userID is require"});
            if(!token) socket.emit("switch permission leader fail", {message: "token is require"});
            if(!newPhoneLeader) socket.emit("switch permission leader fail", {message: "newPhoneLeader is require"});
            const responseFindChat = await axios.get(
              `${CHAT_SERVICE}chat/get-group-chat-byID/${chatID}`
            );
            const chat = responseFindChat.data.chat;
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            const responseFindNewLeader = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${newPhoneLeader}`);
            const userSender = responseFindSender.data.data;
            const userLeader = responseFindNewLeader.data.data;
            const responseSwitchLeader = await axios.post(
              `${CHAT_SERVICE}chat/switch-leader/${userID}`,
              {
                chatID, phoneSender, newPhoneLeader
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const responseCreateMessage = await axios.post(
              `${CHAT_SERVICE}message/create-message/${userID}`,
              {
                time: new Date().toISOString(), chatID,
                content: `${userSender.name} đã chuyển quyền nhóm trưởng cho ${userLeader.name}`,
                phoneSender, type: "notify"
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            const newMessage = responseCreateMessage.data.newMessage;
            io.to(chatID).emit("There's an incoming message", {
              time: newMessage.time, chatID, content: newMessage.content, phoneSender: userSender, type: newMessage.type, messageID: newMessage.messageID,
              replyMessageID: newMessage.replyMessageID, phoneLeader: userLeader
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("switch permission leader fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("switch permission leader fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });
        // Giải tán nhóm
        socket.on('delete chat', async ({ phoneSender, chatID, userID, token }) => {
          try {
            if(!phoneSender) socket.emit("delete chat fail", {message: "phoneSender is require"});
            if(!chatID) socket.emit("delete chat fail", {message: "chatID is require"});
            if(!userID) socket.emit("delete chat fail", {message: "userID is require"});
            if(!token) socket.emit("delete chat fail", {message: "token is require"});
            const responseFindChat = await axios.get(
              `${CHAT_SERVICE}chat/get-group-chat-byID/${chatID}`
            );
            const chat = responseFindChat.data.chat;
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            const userSender = responseFindSender.data.data;
            const responseDeleteChat = await axios.post(
              `${CHAT_SERVICE}chat/delete-chat/${userID}`,
              {
                chatID, phoneSender
              },
              {
                headers: {
                  Token: `Beare ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );
            io.to(chatID).emit("chat has been deleted", {
              chat, phoneSender: userSender
            });
          } catch (err) {
            if (err.response) {
              // Lỗi từ phía server (HTTP 4xx, 5xx)
              console.error("Server response error:", err.response.status, err.response.data);
              socket.emit("delete chat fail", {
                status: "ERR",
                message: err.response.data.message || "Unexpected error"
              });
            } else {
              // Lỗi khác (mất mạng, timeout,...)
              console.error("Unexpected error:", err.message);
              socket.emit("delete chat fail", {
                status: "ERR",
                message: "Unexpected network error"
              });
            }
          }
        });

        //PHẦN XỬ LÍ CALL
        // Khi client gửi offer
        //toUser la userId ma minh muon gui toi
        socket.on('offer', ({ offer, toUser, fromUser }) => {
          io.to(users[toUser]).emit('offer', { offer, from: socket.id, fromUser });
        });

        // Khi client gửi answer
        socket.on('answer', ({ answer, toUser, fromUser }) => {
          io.to(users[toUser]).emit('answer', { answer, from: socket.id, fromUser });
        });

        // Khi client gửi ice-candidate
        socket.on('ice-candidate', ({ candidate, toUser }) => {
          io.to(users[toUser]).emit('ice-candidate', { candidate, from: socket.id, fromUser });
        });

        // Khi client rời đi
        // userLeft là user tắt cuộc gọi
        // userCall là user còn lại, thông báo cho user còn lại biết là người kia đã rời đi
        socket.on('user-left', ({ userLeft, userCall }) => {
          io.to(users[userCall]).emit('user-left', { userLeft, userCall});
        });

        socket.on('disconnect', () => {
          console.log('Socket disconnected:', socket.id);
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