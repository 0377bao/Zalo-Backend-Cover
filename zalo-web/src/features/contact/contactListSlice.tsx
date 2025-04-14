import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserProp } from "data/data";

type FriendRequest = {
  receiver?: UserProp;
  sender?: UserProp;
  message?: string;
  dateSend?: string;
  requestId?: number;
};

type ContactState = {
  listFriend: UserProp[];
  listFriendRequestSent: FriendRequest[];
};

const initialState: ContactState = {
  listFriend: [],
  listFriendRequestSent: [],
};

const contactListSlice = createSlice({
  name: "contactList",
  initialState,
  reducers: {
    setListFriend: (state, action: PayloadAction<UserProp[]>) => {
      state.listFriend = action.payload;
    },
    setListFriendRequestSent: (
      state,
      action: PayloadAction<FriendRequest[]>
    ) => {
      state.listFriendRequestSent = action.payload;
    },
  },
});

export const { setListFriend, setListFriendRequestSent } =
  contactListSlice.actions;

export default contactListSlice.reducer;
