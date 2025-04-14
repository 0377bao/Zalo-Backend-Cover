import { configureStore } from "@reduxjs/toolkit";
import UserReducer from "../slice/UserReducer";
import RequestFriendReducer from "../slice/FriendReducer";

const store = configureStore({
  reducer: {
    userSlice: UserReducer,
    friendSlice: RequestFriendReducer,
  },
});

export default store;
