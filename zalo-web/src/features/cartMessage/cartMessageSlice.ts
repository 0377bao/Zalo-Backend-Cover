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
};

const initialState: CartMessageState = {
  messages: [],
  selectedMessageId: null,
};

const cartMessageSlice = createSlice({
  name: "cartMessage",
  initialState,
  reducers: {
    setMessages: (state, action: PayloadAction<CartMessage[]>) => {
      state.messages = action.payload;
    },
    selectMessage: (state, action: PayloadAction<string>) => {
      state.selectedMessageId = action.payload;
      const message = state.messages.find((msg) => msg.id === action.payload);
      if (message) {
        message.count = 0;
      }
    },
  },
});

export const { setMessages, selectMessage } = cartMessageSlice.actions;
export default cartMessageSlice.reducer;
