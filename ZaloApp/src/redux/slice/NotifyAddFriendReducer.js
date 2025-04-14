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
    increase: (state) => {
      state.value.count += 1;
      return state;
    },
    decrease: (state) => {
      if (state.value != 0) state.value.count -= 1;
      return state;
    },
    addFriendAccepted: (state, action) => {
      const check = state.value.arrAcceptedFriend.find(
        (item) => item.id == action.payload.userID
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
        (item) => item.userID != id
      );
      return state;
    },
    removeAllFriendAccepted: (state, action) => {
      state.value.arrAcceptedFriend = [];
      return state;
    },
  },
});

export const {
  increase,
  decrease,
  addFriendAccepted,
  removeFriendAccepted,
  removeAllFriendAccepted,
} = NotifyAddFriendReducer.actions;

export default NotifyAddFriendReducer.reducer;
