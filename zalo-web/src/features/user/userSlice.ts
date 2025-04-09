import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserProp } from "data/data";

const savedUser = localStorage.getItem("user");
const initialState: UserProp | null = savedUser ? JSON.parse(savedUser) : null;

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserProp>) {
      return action.payload;
    },
    updateUser(state, action: PayloadAction<Partial<UserProp>>) {
      if (state) {
        return { ...state, ...action.payload };
      }
    },
    clearUser: () => {
      return null;
    },
  },
});

export const { setUser, clearUser, updateUser } = userSlice.actions;
export default userSlice.reducer;
