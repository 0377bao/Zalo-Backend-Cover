import { createSlice } from "@reduxjs/toolkit";

export const ChatReducer = createSlice({
  name: "chatSlice",
  initialState: {
    notifyMessage: 0,
    chatList: [],
  },
  reducers: {
    initChatList: (state, action) => {
      state.chatList = [...action.payload];
    },
    addNewMessage: (state, action) => {
      state.chatList = [{ ...action.payload }, ...state.chatList];
    },
    updateUnreadMessage: (state, action) => {
      const message = action.payload;
      // console.log("📥 [Redux] Incoming message for:", message.chatID);
      state.chatList = state.chatList.map((chat) => {
        // console.log("🧾 Checking chat:", chat.chatID);

        if (
          chat.chatID === message.chatID &&
          message.phoneSender?.phone !== chat.currentUserPhone
        ) {
          // console.log("✅ Updating unread for chat:", chat.name);

          return {
            ...chat,
            unread: (chat.unread || 0) + 1,
            autoUnread: true,
            lastMessage: message.content,
            time: message.time,
          };
        }
        return chat;
      });

      state.notifyMessage = state.chatList.reduce(
        (total, itemChat) => total + itemChat.unread,
        0
      );
    },
    markChatAsRead: (state, action) => {
      const chatID = action.payload;
      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === chatID) {
          state.notifyMessage -= chat.unread;
          return { ...chat, unread: 0, autoUnread: false };
        }
        return chat;
      });
    },
    updateRevokedMessage: (state, action) => {
      const { chatID, messageID } = action.payload;
    
      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === chatID) {
          // Nếu message đầu tiên trùng ID thì cập nhật
          const updatedList = [...chat.listMessage];
          if (updatedList.length > 0 && updatedList[0].messageID === messageID) {
            updatedList[0] = {
              ...updatedList[0],
              isMessageRevoke: true,
              reaction: null,
            };
          }
          return {
            ...chat,
            listMessage: updatedList,
            lastMessage: "Tin nhắn đã được thu hồi",
          };
        }
        return chat;
      });
    }
      
  },
});

export const {
  initChatList,
  addNewMessage,
  updateUnreadMessage,
  markChatAsRead,
  updateRevokedMessage,
} = ChatReducer.actions;

export default ChatReducer.reducer;
