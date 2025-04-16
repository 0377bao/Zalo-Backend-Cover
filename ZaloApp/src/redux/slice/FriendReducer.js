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
      state.value = {
        ...state.value,
        requestList: state.value.requestList.filter(
          (request) => request.requestId != action.payload
        ),
      };
    },
    removeReceive: (state, action) => {
      state.value = {
        ...state.value,
        receiveList: state.value.receiveList.filter(
          (receive) => receive.requestId != action.payload
        ),
      };
    },
  },
});

export const { getListRequest, removeRequest, getListReceive, removeReceive } =
  FriendReducer.actions;

export default FriendReducer.reducer;
