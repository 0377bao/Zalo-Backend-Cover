import { configureStore } from "@reduxjs/toolkit";
import UserReducer from "../slice/UserReducer";
import SocketReducer from "../slice/SocketReducer";

const store = configureStore({
  reducer: {
    userSlice: UserReducer,
    socketSlice: SocketReducer,
  },
});

export default store;
