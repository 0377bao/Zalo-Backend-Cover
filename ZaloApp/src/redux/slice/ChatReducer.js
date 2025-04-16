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
      state.chatList = [...state.chatList, { ...action.payload }];
    },
    updateUnreadMessage: (state, action) => {
      const message = action.payload;
      console.log("📥 [Redux] Incoming message for:", message.chatID);

      state.chatList = state.chatList.map((chat) => {
        console.log("🧾 Checking chat:", chat.chatID);

        if (
          chat.chatID === message.chatID &&
          message.phoneSender?.phone !== chat.currentUserPhone
        ) {
          console.log("✅ Updating unread for chat:", chat.name);

          state.notifyMessage += chat.unread ? chat.unread : 1;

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
  },
});

export const {
  initChatList,
  addNewMessage,
  updateUnreadMessage,
  markChatAsRead,
} = ChatReducer.actions;

export default ChatReducer.reducer;
