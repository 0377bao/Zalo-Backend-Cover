import { createSlice } from "@reduxjs/toolkit";

export const UserReducer = createSlice({
  name: "userSlice",
  initialState: {
    value: {},
  },
  reducers: {
    getUser: (state, action) => {
      state.value = { ...action.payload };
    },
    updateUser: (state, action) => {
      state.value = {
        ...state,
        ...action.payload,
      };
    },
  },
});

export const { getUser, updateUser } = UserReducer.actions;

export default UserReducer.reducer;
