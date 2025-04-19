import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ChatItem, MessageItem } from "data/data";

export type ChatItemCard = {
  chatItem: ChatItem;
  count: number; // số tin nhắn chưa đọc
};

type ListChatState = {
  listChat: ChatItemCard[];
  selectedMessageId: string | null;
  tempUnreadMessages: ChatItemCard[];
  activeTab: "all" | "unread";
  isSearchFocused: boolean;
  isInputFocused?: boolean;
};

const initialState: ListChatState = {
  listChat: [],
  selectedMessageId: null,
  tempUnreadMessages: [],
  activeTab: "all",
  isSearchFocused: false,
  isInputFocused: false,
};

const cartMessageSlice = createSlice({
  name: "cartMessage",
  initialState,
  reducers: {
    setMessages: (state, action: PayloadAction<ChatItemCard[]>) => {
      state.listChat = action.payload;
      state.tempUnreadMessages = state.listChat.filter((msg) => msg.count > 0);
    },
    selectMessage: (state, action: PayloadAction<string | null>) => {
      state.selectedMessageId = action.payload;
      const chatItem = state.listChat.find(
        (chat) => chat.chatItem.chatID === action.payload
      );
      if (chatItem) {
        state.listChat = state.listChat.map((chatItemCard) => {
          if (chatItemCard.chatItem.chatID === chatItem.chatItem.chatID) {
            return {
              ...chatItemCard,
              count: 0, // thay đổi ở đây
            };
          }
          return chatItemCard;
        });
      }
    },
    setActiveTab: (state, action: PayloadAction<"all" | "unread">) => {
      state.activeTab = action.payload;
      if (action.payload === "unread") {
        state.tempUnreadMessages = state.listChat.filter(
          (msg) => msg.count > 0
        );
      }
    },
    setSearchFocused: (state, action: PayloadAction<boolean>) => {
      state.isSearchFocused = action.payload;
      if (!action.payload) {
        state.isInputFocused = false; // Khi tắt search, cũng tắt focus
      }
    },
    setInputFocused: (state, action: PayloadAction<boolean>) => {
      state.isInputFocused = action.payload;
    },
    addMessageToChat: (
      state,
      action: PayloadAction<{ chatID: string; message: MessageItem }>
    ) => {
      const { chatID, message } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        console.log("newListChat", message);
        if (
          newListChat[chatItemIndex].chatItem.listMessage.at(0)?.messageID !==
          message.messageID
        ) {
          const updatedChatItem = {
            ...newListChat[chatItemIndex],
            chatItem: {
              ...newListChat[chatItemIndex].chatItem,
              listMessage: [
                message,
                ...(newListChat[chatItemIndex].chatItem.listMessage || []),
              ],
            },
          };
          newListChat[chatItemIndex] = updatedChatItem;
          // setCountisZero(newListChat[chatItemIndex].chatItem.chatID);
          state.listChat = newListChat;
          console.log("updatedChatItem", updatedChatItem);
        }
      }
    },
    setCount: (state, action: PayloadAction<string | undefined>) => {
      const chatID = action.payload;

      state.listChat = state.listChat.map((chatItemCard) => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (chatItemCard.chatItem.chatID === chatID) {
         
            return {
              ...chatItemCard,
              count: chatItemCard.count + 1, // thay đổi ở đây
            };
          }
        return chatItemCard;
      });
    },

    // setCount: (state, action: PayloadAction<string | undefined>) => {
    //   const chatID = action.payload;

    //   state.listChat = state.listChat.map((chatItemCard) => {
    //     if (chatItemCard.chatItem.chatID === chatID) {
    //       // lấy user từ localStorage
    //       const user = JSON.parse(localStorage.getItem("user") || "{}");
    //       // Kiểm tra nếu tin nhắn là của người nhận (không phải người gửi)
    //       const isReceiver = chatItemCard.chatItem.listMessage.some(
    //         (message) => message.phoneSender.phone !== user.phone
    //       );

    //       if (isReceiver) {
    //         // Tăng count chỉ cho người nhận
    //         return {
    //           ...chatItemCard,
    //           count: chatItemCard.count + 1,
    //         };
    //       }
    //     }
    //     return chatItemCard;
    //   });
    // },

    setCountisZero: (state, action: PayloadAction<string | undefined>) => {
      const chatID = action.payload;

      state.listChat = state.listChat.map((chatItemCard) => {
        if (chatItemCard.chatItem.chatID === chatID) {
          return {
            ...chatItemCard,
            count: 0, // thay đổi ở đây
          };
        }
        return chatItemCard;
      });
    },
  },
});

export const {
  setMessages,
  selectMessage,
  setActiveTab,
  setSearchFocused,
  setInputFocused,
  addMessageToChat,
  setCount,
  setCountisZero,
} = cartMessageSlice.actions;
export default cartMessageSlice.reducer;
