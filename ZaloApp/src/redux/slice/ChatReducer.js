import { createSlice } from "@reduxjs/toolkit";

export const ChatReducer = createSlice({
  name: "chatSlice",
  initialState: {
    chatList: [],
  },
  reducers: {
    initChatList: (state, action) => {
      state.chatList = [...action.payload];
    },
    addNewMessage: (state, action) => {
      state.chatList = [...state.chatList, { ...action.payload }];
    },
  },
});

export const { initChatList, addNewMessage } = ChatReducer.actions;

export default ChatReducer.reducer;
