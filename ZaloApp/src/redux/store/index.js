import { configureStore } from "@reduxjs/toolkit";
import UserReducer from "../slice/UserReducer";
import RequestFriendReducer from "../slice/FriendReducer";
import NotifyAddFriendReducer from "../slice/NotifyAddFriendReducer";

const store = configureStore({
  reducer: {
    userSlice: UserReducer,
    friendSlice: RequestFriendReducer,
    notifySlice: NotifyAddFriendReducer,
  },
});

export default store;
