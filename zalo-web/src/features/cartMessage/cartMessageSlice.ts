import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type CartMessage = {
  id: string;
  imgUrl: string;
  name: string;
  content: string;
  time: string;
  count: number;
};

type CartMessageState = {
  messages: CartMessage[];
  selectedMessageId: string | null;
  tempUnreadMessages: CartMessage[];
  activeTab: "all" | "unread";
};

const initialState: CartMessageState = {
  messages: [],
  selectedMessageId: null,
  tempUnreadMessages: [],
  activeTab: "all",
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
      state.selectedMessageId = action.payload;
      const message = state.messages.find((msg) => msg.id === action.payload);
      if (message) {
        message.count = 0;
      }
    },
    setActiveTab: (state, action: PayloadAction<"all" | "unread">) => {
      state.activeTab = action.payload;
      if (action.payload === "unread") {
        state.tempUnreadMessages = state.messages.filter((msg) => msg.count > 0);
      }
    },
  },
});

export const { setMessages, selectMessage, setActiveTab } = cartMessageSlice.actions;
export default cartMessageSlice.reducer;
