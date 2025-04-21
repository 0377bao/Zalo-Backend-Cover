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
          } catch (error) {
            console.error(`Error fetching user data for ${senderID}:`, error.message);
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
          } catch (error) {
            console.error(`Error fetching user data for ${senderID}:`, error.message);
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
          } catch (error) {
            console.error(`Error fetching user data for ${receiverID}:`, error.message);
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
          } catch (error) {
            console.error(`Error fetching user data for ${senderID}:`, error.message);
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
            if(responseCreateMessage.data.status == "ERR") {
              socket.emit("sent message fail", {
                ...responseCreateMessage.data
              })
            } else {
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
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseRevokeMessage.data.status == "ERR") {
              socket.emit("revoke message fail", {
                ...responseRevokeMessage.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              io.to(chatID).emit("Has message been revoked", {
                chatID, phoneRevoke: sender.data.data, messageRevoke: responseRevokeMessage.data.updatedMessage
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responsePinMessage.data.status == "ERR") {
              socket.emit("pin message fail", {
                ...responsePinMessage.data
              })
            } else {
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
              if(responseCreateMessage.data.status == "ERR") {
                console.log(responseCreateMessage.data.message);
                
                socket.emit("pin message fail", {
                  ...responseCreateMessage.data
                })
              }
              const phoneSenderMessage = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${responsePinMessage.data.updatedMessage.phoneSender}`);
              responsePinMessage.data.updatedMessage.phoneSender = phoneSenderMessage.data.data;
              responseCreateMessage.data.newMessage.phoneSender = sender.data.data;
              io.to(chatID).emit("Has message been pined", {
                chatID, messagePin: responsePinMessage.data.updatedMessage,
                messageNotifyPin:  responseCreateMessage.data.newMessage
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseUnPinMessage.data.status == "ERR") {
              socket.emit("unpin message fail", {
                ...responseUnPinMessage.data
              })
            } else {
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
              if(responseCreateMessage.data.status == "ERR") {
                console.log(responseCreateMessage.data.message);
                
                socket.emit("unpin message fail", {
                  ...responseCreateMessage.data
                })
              }
              const phoneSenderMessage = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${responseUnPinMessage.data.updatedMessage.phoneSender}`);
              responseUnPinMessage.data.updatedMessage.phoneSender = phoneSenderMessage.data.data;
              responseCreateMessage.data.newMessage.phoneSender = sender.data.data;
              io.to(chatID).emit("Message has been unpinned", {
                chatID, messageUnPin: responseUnPinMessage.data.updatedMessage,
                messageNotifyPin:  responseCreateMessage.data.newMessage
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseReactMessage.data.status == "ERR") {
              socket.emit("react message fail", {
                ...responseReactMessage.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              const reactPhoneMember = await Promise.all(responseReactMessage.data.updatedMessage.phoneMemberReact.map(async (itemMember) => {
                const result =  await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${itemMember}`);
                return result.data.data;
              }));
              responseReactMessage.data.updatedMessage.phoneMemberReact = reactPhoneMember;
              io.to(chatID).emit("Has message been reacted", {
                chatID, phoneSender: sender.data.data, message: responseReactMessage.data.updatedMessage,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseRemoveMessage.data.status == "ERR") {
              socket.emit("remove message fail", {
                ...responseRemoveMessage.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              socket.emit("Has message been removed", {
                chatID, phoneSender: sender.data.data, message: responseRemoveMessage.data.updatedMessage,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseReactMessage.data.status == "ERR") {
              socket.emit("un react message fail", {
                ...responseReactMessage.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              io.to(chatID).emit("Has message been un reacted", {
                chatID, phoneSender: sender.data.data, message: responseReactMessage.data.updatedMessage,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseUpdateTimeLastRead.data.status == "ERR") {
              socket.emit("update time last read fail", {
                ...responseUpdateTimeLastRead.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              socket.emit("update time last read successfully", {
                chatID, phoneSender: sender.data.data, userEffectChat: responseUpdateTimeLastRead.data.userEffectChat,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
          }
        });

        // PHẦN GROUP
        // Tạo group
        socket.on('create group', async ({member, phoneLeader, avatar, nameChat}) => {
          try {
            if(!nameChat) {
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
              nameChat = membersDetail.map(item => item.name).join(" ,");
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
          } catch (error) {
            console.error(`Error fetching user data for ${senderID}:`, error.message);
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
            if(responseUpdateAvatar.data.status == "ERR") {
              socket.emit("update avatar chat fail", {
                ...responseUpdateAvatar.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              io.to(chatID).emit("avatar has been updated", {
                chatID, phoneSender: sender.data.data, chat: responseUpdateAvatar.data.chatUpdate,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseUpdateName.data.status == "ERR") {
              socket.emit("update name chat fail", {
                ...responseUpdateName.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              io.to(chatID).emit("name chat has been updated", {
                chatID, phoneSender: sender.data.data, chat: responseUpdateName.data.chatUpdate,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseUpdateBackground.data.status == "ERR") {
              socket.emit("update background chat fail", {
                ...responseUpdateBackground.data
              })
            } else {
              const sender = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
              io.to(chatID).emit("background chat has been updated", {
                chatID, phoneSender: sender.data.data, chat: responseUpdateBackground.data.chatUpdate,
              });
            }
          } catch (error) {
            console.error(`Error fetching user data for ${userID}:`, error.message);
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
            if(responseFindChat.data.status == "ERR") {
              console.log(responseFindChat.data.message);
              
              socket.emit("add member fail", {
                ...responseFindChat.data
              })
              return;
            }
            const chat = responseFindChat.data.chat;
            const responseFindUser = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneMemberAdd}`);
            const responseFindSender = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phoneSender}`);
            if(responseFindUser.data.status == "ERR") {
              console.log(responseFindUser.data.message);
              socket.emit("add member fail", {
                ...responseFindUser.data
              })
              return;
            }
            if(responseFindSender.data.status == "ERR") {
              console.log(responseFindSender.data.message);
              socket.emit("add member fail", {
                ...responseFindSender.data
              })
              return;
            }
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
              if(responseAddMember.data.status == "ERR") {
                console.log(responseAddMember.data.message);
                socket.emit("add member fail", {
                 ...responseAddMember.data
                })
                return;
              } else {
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
                if(responseCreateMessage.data.status == "ERR") {
                  console.log(responseCreateMessage.data.message);
                  
                  socket.emit("add member fail", {
                    ...responseCreateMessage.data
                  })
                } else {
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
                  if(responseGetMessage.data.status == "ERR") {
                    console.log(responseGetMessage.data.message);
                    socket.emit("add member fail", {
                      ...responseGetMessage.data
                    })
                  }
                  chat.listMessage = responseGetMessage.data.listChat;
                  io.to(targetUserAdd).emit("you have been added to the group chat", {
                    chat, phoneSender: userAdd
                  })
                }
              }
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
              if(responseAddMemberApproval.data.status == "ERR") {
                console.log(responseAddMemberApproval.data.message);
                socket.emit("add member fail", {
                 ...responseAddMemberApproval.data
                })
                return;
              } else {
                const responseLeader = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${chat.phoneLeader}`);
                io.to(responseLeader.data.data.userID).emit("There are member waiting to be approval", {
                  chat, userAdd
                })
              }
            }
          } catch (error) {
            console.error(`Error fetching user data for ${senderID}:`, error.message);
          }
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