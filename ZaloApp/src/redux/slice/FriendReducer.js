import { createSlice } from "@reduxjs/toolkit";

export const FriendReducer = createSlice({
  name: "RequestFriendSlice",
  initialState: {
    value: {
      requestList: [],
      receiveList: [],
    },
  },
  reducers: {
    getListRequest: (state, action) => {
      state.value = {
        ...state.value,
        requestList: action.payload,
      };
    },
    getListReceive: (state, action) => {
      state.value = {
        ...state.value,
        receiveList: action.payload,
      };
    },
    removeRequest: (state, action) => {
      const { id } = action.payload;
      state.value = {
        ...state.value,
        requestList: state.value.filter((request) => request.id != id),
      };
    },
    removeReceive: (state, action) => {
      const { id } = action.payload;
      state.value = {
        ...state.value,
        receiveList: state.value.filter((receive) => receive.id != id),
      };
    },
  },
});

export const { getListRequest, removeRequest, getListReceive, removeReceive } =
  FriendReducer.actions;

export default FriendReducer.reducer;
