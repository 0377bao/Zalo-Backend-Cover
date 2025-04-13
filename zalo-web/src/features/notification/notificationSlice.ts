import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type NotificationSocket = {
    isNotificationRequest : boolean;
    isNotificationAccept: boolean;
}
const initialState: NotificationSocket ={
    isNotificationRequest: false,
    isNotificationAccept : false
}
const notificationSlice = createSlice({
    name: "notification",
    initialState,
    reducers: {
      setNotificationAccept: (
        state,
        action: PayloadAction<boolean>
      ) => {
        state.isNotificationAccept = action.payload;
      },
      setNotificationRequest: (
        state,
        action: PayloadAction<boolean>
      ) => {
        state.isNotificationRequest = action.payload;
      },
    },
  });
export const { setNotificationAccept, setNotificationRequest } = notificationSlice.actions;
export default notificationSlice.reducer;