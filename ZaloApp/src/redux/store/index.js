import { configureStore } from "@reduxjs/toolkit";
import UserReducer from "../slice/UserReducer";
import RequestFriendReducer from "../slice/FriendReducer";
import NotifyAddFriendReducer from "../slice/NotifyAddFriendReducer";
import ChatReducer from "../slice/ChatReducer";

const store = configureStore({
  reducer: {
    userSlice: UserReducer,
    friendSlice: RequestFriendReducer,
    notifySlice: NotifyAddFriendReducer,
    chatSlice: ChatReducer,
  },
});

export default store;
