import { createSlice } from "@reduxjs/toolkit";

export const NotifyAddFriendReducer = createSlice({
  name: "notifySlice",
  initialState: {
    value: {
      count: 0,
      arrAcceptedFriend: [],
    },
  },
  reducers: {
    initialValue: (state, action) => {
      state.value.count = action.payload;
      return state;
    },
    increase: (state) => {
      state.value.count += 1;
      return state;
    },
    decrease: (state) => {
      if (state.value.count != 0) state.value.count -= 1;
      else state.value.count = 0;
      return state;
    },
    addFriendAccepted: (state, action) => {
      const check = state.value.arrAcceptedFriend.find(
        (item) => item.receiver.userID == action.payload.userID
      );
      if (!check) {
        state.value.arrAcceptedFriend = [
          ...state.value.arrAcceptedFriend,
          { ...action.payload },
        ];
      }
      return state;
    },
    removeFriendAccepted: (state, action) => {
      const { id } = action.payload;
      state.value.arrAcceptedFriend = state.value.arrAcceptedFriend.filter(
        (item) => item.sender.userID != id
      );
      return state;
    },
    removeAllFriendAccepted: (state, action) => {
      state.value.arrAcceptedFriend = [];
      return state;
    },
    resetNotify: (state, action) => {
      state.value.count = 0;
      state.value.arrAcceptedFriend = [];
      return state;
    },
  },
});

export const {
  initialValue,
  increase,
  decrease,
  addFriendAccepted,
  removeFriendAccepted,
  removeAllFriendAccepted,
  resetNotify,
} = NotifyAddFriendReducer.actions;

export default NotifyAddFriendReducer.reducer;
