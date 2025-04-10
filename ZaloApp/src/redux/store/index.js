import { configureStore } from "@reduxjs/toolkit";
import UserReducer from "../slice/UserReducer";

const store = configureStore({
  reducer: {
    userSlice: UserReducer,
  },
});

export default store;
