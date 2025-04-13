import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type CartMessage = {
  id: string;
  imgUrl: string; // avata
  name: string; 
  content: string;
  time: string; // thời gian 
  count: number; // số tin nhắn chưa đọc
};

type CartMessageState = {
  messages: CartMessage[];
  selectedMessageId: string | null;
  tempUnreadMessages: CartMessage[];
  activeTab: "all" | "unread";
  isSearchFocused: boolean;
  isInputFocused?: boolean;
};

const initialState: CartMessageState = {
  messages: [],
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
    setMessages: (state, action: PayloadAction<CartMessage[]>) => {
      state.messages = action.payload;
      state.tempUnreadMessages = state.messages.filter((msg) => msg.count > 0);
    },
    selectMessage: (state, action: PayloadAction<string>) => {
      console.log("axv",action.payload)
      state.selectedMessageId = action.payload;
      const message = state.messages.find((msg) => msg.id === action.payload);
      if (message) {
        message.count = 0;
      }
    },
    setActiveTab: (state, action: PayloadAction<"all" | "unread">) => {
      state.activeTab = action.payload;
      if (action.payload === "unread") {
        state.tempUnreadMessages = state.messages.filter(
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
