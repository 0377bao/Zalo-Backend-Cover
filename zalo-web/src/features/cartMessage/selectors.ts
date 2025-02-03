import { RootState } from "app/store";

export const selectSelectedMessageId = (state: RootState) =>
  state.cartMessage.selectedMessageId;
export const selectSelectedMessage = (state: RootState) =>
  state.cartMessage.messages.find(
    (msg) => msg.id === state.cartMessage.selectedMessageId
  );
