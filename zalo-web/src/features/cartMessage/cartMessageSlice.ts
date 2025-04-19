import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ChatItem, MessageItem } from "data/data";

export type ChatItemCard = {
  chatItem: ChatItem;
  count: number; // số tin nhắn chưa đọc
};

type ListChatState = {
  listChat: ChatItemCard[];
  selectedMessageId: string | null;
  tempUnreadMessages: ChatItemCard[];
  activeTab: "all" | "unread";
  isSearchFocused: boolean;
  isInputFocused?: boolean;
};

const initialState: ListChatState = {
  listChat: [],
  selectedMessageId: null,
  tempUnreadMessages: [],
  activeTab: "all",
  isSearchFocused: false,
  isInputFocused: false,
};

const cartMessageSlice = createSlice({
  name: "cartMessage",
  initialState,
  reducers: {
    setMessages: (state, action: PayloadAction<ChatItemCard[]>) => {
      state.listChat = action.payload;
      state.tempUnreadMessages = state.listChat.filter((msg) => msg.count > 0);
    },
    selectMessage: (state, action: PayloadAction<string | null>) => {
      state.selectedMessageId = action.payload;
      const chatItem = state.listChat.find(
        (chat) => chat.chatItem.chatID === action.payload
      );
      if (chatItem) {
        state.listChat = state.listChat.map((chatItemCard) => {
          if (chatItemCard.chatItem.chatID === chatItem.chatItem.chatID) {
            return {
              ...chatItemCard,
              count: 0, // thay đổi ở đây
            };
          }
          return chatItemCard;
        });
      }
    },
    setActiveTab: (state, action: PayloadAction<"all" | "unread">) => {
      state.activeTab = action.payload;
      if (action.payload === "unread") {
        state.tempUnreadMessages = state.listChat.filter(
          (msg) => msg.count > 0
        );
      }
    },
    setSearchFocused: (state, action: PayloadAction<boolean>) => {
      state.isSearchFocused = action.payload;
      if (!action.payload) {
        state.isInputFocused = false; // Khi tắt search, cũng tắt focus
      }
    },
    setInputFocused: (state, action: PayloadAction<boolean>) => {
      state.isInputFocused = action.payload;
    },
    addMessageToChat: (
      state,
      action: PayloadAction<{ chatID: string; message: MessageItem }>
    ) => {
      const { chatID, message } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        if (
          newListChat[chatItemIndex].chatItem.listMessage.at(0)?.messageID !==
          message.messageID
        ) {
          const updatedChatItem = {
            ...newListChat[chatItemIndex],
            chatItem: {
              ...newListChat[chatItemIndex].chatItem,
              listMessage: [
                message,
                ...(newListChat[chatItemIndex].chatItem.listMessage || []),
              ],
            },
          };
          newListChat[chatItemIndex] = updatedChatItem;
          state.listChat = newListChat;
        }
      }
    },
    addMesPin: (
      state,
      action: PayloadAction<{ chatID: string; message: MessageItem }>
    ) => {
      const {chatID,message} = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        if (
          newListChat[chatItemIndex].chatItem.listMessagePin.at(0)?.messageID !==
          message.messageID
        ) {
          const updatedChatItem = {
            ...newListChat[chatItemIndex],
            chatItem: {
              ...newListChat[chatItemIndex].chatItem,
              listMessagePin: [
                message,
                ...(newListChat[chatItemIndex].chatItem.listMessagePin || []),
              ],
            },
          };
          newListChat[chatItemIndex] = updatedChatItem;
          state.listChat = newListChat;
        }
      }
    },
    setRekove:(
      state,
      action: PayloadAction<{ chatID: string; mesID: string }>
    ) => {
      const {chatID,mesID} = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        newListChat[chatItemIndex].chatItem.listMessage.forEach(mes=>{
          if(mes.messageID===mesID){
            mes.isMessageRevoke=true;
          }
        })
      }
    },
    RemoveMesPin: (
      state,
      action: PayloadAction<{ chatID: string; message: MessageItem }>
    ) => {
      const {chatID,message} = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        const updatedListMessagePin = newListChat[chatItemIndex].chatItem.listMessagePin.filter(mes => {
          return mes.messageID !== message.messageID;
        });
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            listMessagePin: updatedListMessagePin,
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
   },
});

export const {
  setMessages,
  selectMessage,
  setActiveTab,
  setSearchFocused,
  setInputFocused,
  addMessageToChat,
  addMesPin,
  RemoveMesPin,
  setRekove,
} = cartMessageSlice.actions;
export default cartMessageSlice.reducer;
