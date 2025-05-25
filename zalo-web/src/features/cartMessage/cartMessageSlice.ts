import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ChatItem, Member, MessageItem } from "data/data";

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
  isPin: string; // Trạng thái pin của cuộc trò chuyện
  sreachMessage?: {
    keyword: string;
    messageId: string;
  }; // Dùng để lưu trữ từ khóa tìm kiếm
};

const initialState: ListChatState = {
  listChat: [],
  selectedMessageId: null,
  tempUnreadMessages: [],
  activeTab: "all",
  isSearchFocused: false,
  isInputFocused: false,
  isPin: "",
  sreachMessage: undefined, // Dùng để lưu trữ từ khóa tìm kiếm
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
          state.listChat = newListChat;
        }
      }
    },
    addListMessage: (
      state,
      action: PayloadAction<{ chatID: string; messages: MessageItem[] }>
    ) => {
      const { chatID, messages } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            listMessage: [
              ...(newListChat[chatItemIndex].chatItem.listMessage || []),
              ...messages,
            ],
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    addMesPin: (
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
        if (
          newListChat[chatItemIndex].chatItem.listMessagePin.at(0)
            ?.messageID !== message.messageID
        ) {
          const updatedChatItem = {
            ...newListChat[chatItemIndex],
            chatItem: {
              ...newListChat[chatItemIndex].chatItem,
              listMessagePin: [
                message,
                ...(newListChat[chatItemIndex].chatItem.listMessagePin || []),
              ],
            },
          };
          newListChat[chatItemIndex] = updatedChatItem;
          state.listChat = newListChat;
        }
      }
    },
    setRekove: (
      state,
      action: PayloadAction<{ chatID: string; mesID: string }>
    ) => {
      const { chatID, mesID } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        newListChat[chatItemIndex].chatItem.listMessage.forEach((mes) => {
          if (mes.messageID === mesID) {
            mes.isMessageRevoke = true;
          }
        });
      }
    },
    RemoveMesPin: (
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
        const updatedListMessagePin = newListChat[
          chatItemIndex
        ].chatItem.listMessagePin.filter((mes) => {
          return mes.messageID !== message.messageID;
        });
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            listMessagePin: updatedListMessagePin,
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    addReactMes: (
      state,
      action: PayloadAction<{
        chatID: string;
        phoneSender: Member;
        mesID: string;
      }>
    ) => {
      const { chatID, phoneSender, mesID } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];

        const updatedMessages = newListChat[
          chatItemIndex
        ].chatItem.listMessage.map((mes) => {
          if (mes.messageID === mesID) {
            let currentReactList = [...(mes.phoneMemberReact || [])];
            console.log("currentReactList", currentReactList);
            console.log("phoneSender", phoneSender.userID);
            const indexReacted = currentReactList.findIndex(
              (member) => {
                console.log(member.userID === phoneSender.userID);
                return member.userID === phoneSender.userID;
              } // Tìm vị trí của phoneSender trong danh sách react
            );
            console.log("indexReacted", indexReacted);
            if (indexReacted !== -1) {
              // Bỏ react
              currentReactList = currentReactList.filter(
                (member) => member.userID !== phoneSender.userID // Loại bỏ phoneSender khỏi danh sách react
              );
            } else {
              // Thả react
              const newReactMember = {
                userID: phoneSender.userID,
                name: phoneSender.name,
                avatar: phoneSender.avatar,
                phone: phoneSender.phone,
              };
              currentReactList = [...currentReactList, newReactMember]; // Thêm phoneSender vào danh sách react
            }
            console.log("currentReactList", currentReactList);

            return {
              ...mes,
              phoneMemberReact: currentReactList,
            };
          }
          return mes;
        });
        console.log("123", updatedMessages);

        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            listMessage: updatedMessages,
          },
        };

        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    removeMes: (
      state,
      action: PayloadAction<{
        chatID: string;
        messageRemove: MessageItem | undefined;
      }>
    ) => {
      const { chatID, messageRemove } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1 && messageRemove) {
        const newListChat = [...state.listChat];
        const updatedMessages = newListChat[
          chatItemIndex
        ].chatItem.listMessage.filter(
          (mes) => mes.messageID !== messageRemove.messageID
        );
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            listMessage: updatedMessages,
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    addChat: (state, action: PayloadAction<ChatItem>) => {
      const chatItem = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatItem.chatID
      );
      if (chatItemIndex === -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        let newListChat = [...state.listChat];
        const newChatItemCard: ChatItemCard = {
          chatItem: chatItem,
          count: 0, // số tin nhắn chưa đọc
        };
        newListChat = [newChatItemCard, ...newListChat];
        state.listChat = newListChat;
      }
    },
    removeChat: (state, action: PayloadAction<string>) => {
      const chatID = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        newListChat.splice(chatItemIndex, 1);
        state.listChat = newListChat;
      }
    },
    setChangeInfoGroup: (
      state,
      action: PayloadAction<{
        chatID: string;
        nameChat?: string;
        avatar?: string;
      }>
    ) => {
      const { chatID, nameChat, avatar } = action.payload;
      const chatItem = state.listChat.find(
        (chat) => chat.chatItem.chatID === chatID
      );

      if (chatItem) {
        if (nameChat !== undefined) {
          chatItem.chatItem.nameChat = nameChat;
        }
        if (avatar !== undefined) {
          chatItem.chatItem.avatar = avatar;
        }
      }
    },
    changeType: (
      state,
      action: PayloadAction<{ chatID: string; type: string }>
    ) => {
      const { type, chatID } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            type: type,
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    changeLeader: (
      state,
      action: PayloadAction<{ chatID: string; memberLeader: string }>
    ) => {
      const { chatID, memberLeader } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            phoneLeader: memberLeader,
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    addMenberToApprovalMenber: (
      state,
      action: PayloadAction<{
        chatID: string;
        phoneMemberApproval: Member;
      }>
    ) => {
      const { chatID, phoneMemberApproval } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        if (
          newListChat[chatItemIndex].chatItem.memberWaitApproval.findIndex(
            (member) => member.userID === phoneMemberApproval.userID
          ) !== -1
        ) {
          return;
        }
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            memberWaitApproval: [
              ...(newListChat[chatItemIndex].chatItem.memberWaitApproval || []),
              phoneMemberApproval,
            ],
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
      }
    },
    pinChat: (state, action: PayloadAction<{ chatID: string }>) => {
      const { chatID } = action.payload;
      const chatItemIndex = state.listChat.findIndex(
        (chat) => chat.chatItem.chatID === chatID
      );
      if (chatItemIndex !== -1) {
        // Tạo bản sao của listChat để đảm bảo tính bất biến
        const newListChat = [...state.listChat];
        const updatedChatItem = {
          ...newListChat[chatItemIndex],
          chatItem: {
            ...newListChat[chatItemIndex].chatItem,
            isPin: !newListChat[chatItemIndex].chatItem.isPin, // Chuyển đổi trạng thái pin
          },
        };
        newListChat[chatItemIndex] = updatedChatItem;
        state.listChat = newListChat;
        state.isPin = newListChat[chatItemIndex].chatItem.isPin ? chatID : ""; // Cập nhật trạng thái pin
      }
    },
    sreachMessage: (
      state,
      action: PayloadAction<{ keyword: string; messageId: string }>
    ) => {
      const { keyword, messageId } = action.payload;
      state.sreachMessage = {
        keyword: keyword,
        messageId: messageId,
      };
    },
    clearSearchMessage: (
      state,
    ) => {
      state.sreachMessage = {
        keyword: "",
        messageId: "",
      };
    },
  },
});

export const {
  clearSearchMessage,
  removeChat,
  setChangeInfoGroup,
  setMessages,
  selectMessage,
  setActiveTab,
  setSearchFocused,
  setInputFocused,
  addMessageToChat,
  addMesPin,
  RemoveMesPin,
  setRekove,
  addReactMes,
  addListMessage,
  removeMes,
  addChat,
  changeType,
  changeLeader,
  addMenberToApprovalMenber,
  pinChat,
  sreachMessage,
} = cartMessageSlice.actions;
export default cartMessageSlice.reducer;
