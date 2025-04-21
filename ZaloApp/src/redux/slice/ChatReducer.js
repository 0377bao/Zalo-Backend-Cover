import { createSlice } from "@reduxjs/toolkit";

export const ChatReducer = createSlice({
  name: "chatSlice",
  initialState: {
    notifyMessage: 0,
    chatList: [],
    listMessagePin: [],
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
    
      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === message.chatID) {
          return {
            ...chat,
            unread: (chat.unread || 0) + 1,
            autoUnread: chat.autoUnread,
            lastMessage: message.content,
            time: message.time,
          };
        }
        return chat;
      });
    
      // Cập nhật notify tổng
      state.notifyMessage = state.chatList.reduce(
        (total, itemChat) => total + (itemChat.unread || 0),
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
    resetNotifyMessage: (state, action) => {
      state.notifyMessage = 0;
      state.chatList = [];
      return state;
    },
    updateRevokedMessage: (state, action) => {
      const { chatID, messageID } = action.payload;

      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === chatID) {
          // Nếu message đầu tiên trùng ID thì cập nhật
          const updatedList = [...chat.listMessage];
          if (
            updatedList.length > 0 &&
            updatedList[0].messageID === messageID
          ) {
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
    },
    resetUnreadMessage: (state, action) => {
      const chatID = action.payload;

      state.chatList = state.chatList.map((chat) =>
        chat.chatID === chatID
          ? { ...chat, unread: 0, autoUnread: false }
          : chat
      );
    },
    pinMessage: (state, action) => {
      const { chatId, messId } = action.payload;
      // tìm chat có message được pin trong đoạn chat
      const chatItem = state.chatList.find((item) => item.chatID == chatId);
      // tìm message được pin trong chat
      const messageBePin = chatItem.listMessage.find(
        (item) => item.messageID == messId
      );

      state.listMessagePin = [
        { ...messageBePin, isPinned: true },
        ...state.listMessagePin,
      ];

      state.chatList = state.chatList.map(
        (chatItem) =>
          (chatItem.chatID = chatId
            ? {
                ...chatItem,
                listMessage: chatItem.listMessage.map((messItem) =>
                  messItem.messageID == messId
                    ? { ...messItem, isPinned: true }
                    : messItem
                ),
              }
            : chatItem)
      );
    },
    initListMessagePin: (state, action) => {
      state.listMessagePin = [...action.payload];
    },
    removeMessagePin: (state, action) => {
      state.listMessagePin = state.listMessagePin.filter(
        (item) => item.messageID != action.payload.messId
      );
      return state;
    },
    increaseNotify: (state, action) => {
      state.notifyMessage += 1;
    },
    decreaseNotify: (state, action) => {
      state.notifyMessage -= 1;
    },
    resetNotifyCountChat: (state, action) => {
      state.notifyMessage = 0;
    },
    addGroupChat: (state,action) => {
      state.groupChats.push(action.payload);
    },
    removeMessageChat: (state, action) => {
      const { chatId, messId, phoneRemove } = action.payload;
      // tìm chat item có tin nhắn remove
      const chatItem = state.chatList.find((item) => item.chatID == chatId);

      // tìm message được remove
      const updateListMessageChatItem = chatItem.listMessage.map((item) =>
        item.messageID == messId
          ? {
              ...item,
              phoneMemberDelete: [...item.phoneMemberDelete, phoneRemove],
            }
          : item
      );

      // update lại chatList
      state.chatList = state.chatList.map((item) =>
        item.chatID == chatId
          ? {
              ...item,
              listMessage: [...updateListMessageChatItem],
            }
          : item
      );
      return state;
    },
    updateChatList(state, action) {
      state.chatList = action.payload;
    },
  },
});

export const {
  initChatList,
  addNewMessage,
  updateUnreadMessage,
  markChatAsRead,
  resetNotifyMessage,
  updateRevokedMessage,
  resetUnreadMessage,
  pinMessage,
  initListMessagePin,
  removeMessagePin,
  increaseNotify,
  decreaseNotify,
  resetNotifyCountChat,
  addGroupChat,
  removeMessageChat,
  updateChatList,
} = ChatReducer.actions;

export default ChatReducer.reducer;
