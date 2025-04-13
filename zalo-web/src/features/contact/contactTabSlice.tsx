import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ContactTabState {
  selectedTab: "friend-list" | "friend-request";
}

const initialState: ContactTabState = {
  selectedTab: "friend-request",
};

const contactTabSlice = createSlice({
  name: "contactTab",
  initialState,
  reducers: {
    setContactTab: (
      state,
      action: PayloadAction<"friend-list" | "friend-request">
    ) => {
      state.selectedTab = action.payload;
    },
  },
});

export const { setContactTab } = contactTabSlice.actions;
export default contactTabSlice.reducer;
