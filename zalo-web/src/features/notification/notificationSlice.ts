import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type NotificationSocket = {
  isNotificationRequest: boolean;
  isNotificationAccept: boolean;
  isNotificationRequestSent: boolean;
  isNotification: boolean;
};
const initialState: NotificationSocket = {
  isNotificationRequest: false,
  isNotificationAccept: false,
  isNotificationRequestSent: false,
  isNotification: false,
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
  },
});
export const {
  setNotificationAccept,
  setNotificationRequest,
  setNotificationRequestSent,
  setNotification,
} = notificationSlice.actions;
export default notificationSlice.reducer;
