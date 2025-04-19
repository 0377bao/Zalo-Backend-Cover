import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type NotificationSocket = {
  isNotificationRequest: boolean;
  isNotificationAccept: boolean;
  isNotificationRequestSent: boolean;
  isNotification: boolean;
  isNotificationCancel: boolean;
  checkUser?: boolean;
};
const initialState: NotificationSocket = {
  isNotificationRequest: false,
  isNotificationAccept: false,
  isNotificationRequestSent: false,
  isNotification: false,
  isNotificationCancel: false,
  checkUser: true,
};
const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    setNotificationAccept: (state, action: PayloadAction<boolean>) => {
      state.isNotificationAccept = action.payload;
    },
    setNotificationRequest: (state, action: PayloadAction<boolean>) => {
      state.isNotificationRequest = action.payload;
    },
    setNotificationRequestSent: (state, action: PayloadAction<boolean>) => {
      state.isNotificationRequestSent = action.payload;
    },
    setNotification: (state, action: PayloadAction<boolean>) => {
      state.isNotification = action.payload;
    },
    setNotificationCancel: (state, action: PayloadAction<boolean>) => {
      state.isNotificationCancel = action.payload;
    },
    setCheckUserCurrent: (state, action: PayloadAction<boolean>) => {
      state.checkUser = action.payload;
    },
  },
});
export const {
  setCheckUserCurrent,
  setNotificationAccept,
  setNotificationRequest,
  setNotificationRequestSent,
  setNotification,
  setNotificationCancel,
} = notificationSlice.actions;
export default notificationSlice.reducer;
