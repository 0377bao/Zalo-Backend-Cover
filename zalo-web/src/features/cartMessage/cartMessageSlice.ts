import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ChatItem } from "data/data";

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
    selectMessage: (state, action: PayloadAction<string>) => {
      state.selectedMessageId = action.payload;
      const chatItem = state.listChat.find((chat) => chat.chatItem.chatID === action.payload);
      if (chatItem) {
        chatItem.count = 0;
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
  },
});

export const {
  setMessages,
  selectMessage,
  setActiveTab,
  setSearchFocused,
  setInputFocused,
} = cartMessageSlice.actions;
export default cartMessageSlice.reducer;
