import { createSlice, current } from "@reduxjs/toolkit";

export const ChatReducer = createSlice({
  name: "chatSlice",
  initialState: {
    notifyMessage: 0,
    chatList: [],
    listMessagePin: [],
    chatItem: {},
    mapPinChat: [],
    arrChatBeHidden: [],
  },
  reducers: {
    initChatList: (state, action) => {
      state.chatList = [...action.payload];
    },
    addNewConversation: (state, action) => {
      state.chatList = [{ ...action.payload }, ...state.chatList];
    },
    updateUnreadMessage: (state, action) => {
      const message = action.payload;

      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === message.chatID) {
          return {
            ...chat,
            unread: (chat.unread || 0) + 1,
            autoUnread: chat.autoUnread,
            lastMessage: message.content,
            time: message.time,
            listMessage: [message, ...chat.listMessage],
          };
        }
        return chat;
      });

      // Cập nhật notify tổng
      state.notifyMessage = state.chatList.reduce(
        (total, itemChat) => total + (itemChat.unread || 0),
        0
      );
    },
    markChatAsRead: (state, action) => {
      const chatID = action.payload;
      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === chatID) {
          state.notifyMessage -= chat.unread;
          return { ...chat, unread: 0, autoUnread: false };
        }
        return chat;
      });
    },
    resetNotifyMessage: (state, action) => {
      state.notifyMessage = 0;
      state.chatList = [];
      return state;
    },
    updateRevokedMessage: (state, action) => {
      const { chatID, messageID } = action.payload;

      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === chatID) {
          // Nếu message đầu tiên trùng ID thì cập nhật
          const updatedList = [...chat.listMessage];
          if (
            updatedList.length > 0 &&
            updatedList[0].messageID === messageID
          ) {
            updatedList[0] = {
              ...updatedList[0],
              isMessageRevoke: true,
              reaction: null,
            };
          }
          return {
            ...chat,
            listMessage: updatedList,
            lastMessage: "Tin nhắn đã được thu hồi",
          };
        }
        return chat;
      });
    },
    resetUnreadMessage: (state, action) => {
      const chatID = action.payload;

      state.chatList = state.chatList.map((chat) =>
        chat.chatID === chatID
          ? { ...chat, unread: 0, autoUnread: false }
          : chat
      );
    },
    pinMessage: (state, action) => {
      const { chatId, messId } = action.payload;
      // tìm chat có message được pin trong đoạn chat
      const chatItem = state.chatList.find((item) => item.chatID == chatId);
      // tìm message được pin trong chat
      const messageBePin = chatItem.listMessage.find(
        (item) => item.messageID == messId
      );

      state.listMessagePin = [
        { ...messageBePin, isPinned: true },
        ...state.listMessagePin,
      ];

      state.chatList = state.chatList.map((chatItem) =>
        chatItem.chatID == chatId
          ? {
              ...chatItem,
              listMessage: chatItem.listMessage.map((messItem) =>
                messItem.messageID == messId
                  ? { ...messItem, isPinned: true }
                  : messItem
              ),
            }
          : chatItem
      );
    },
    initListMessagePin: (state, action) => {
      state.listMessagePin = [...action.payload];
    },
    removeMessagePin: (state, action) => {
      if (state.listMessagePin.length > 0) {
        state.listMessagePin = state.listMessagePin.filter(
          (item) => item.messageID != action.payload.messId
        );
      }
      if (Object.keys(state.chatItem).length != 0) {
        const chatItemCopy = { ...state.chatItem };
        const indexMessageUpdate = chatItemCopy.listMessage.findIndex(
          (i) => i.messageID == action.payload.messId
        );
        if (indexMessageUpdate != -1) {
          chatItemCopy.listMessage[indexMessageUpdate].isPinned = false;
        }
        state.chatItem = { ...chatItemCopy };
      }

      // update chat list
      state.chatList = state.chatList.map((chatItem) =>
        chatItem.chatID == action.payload.chatId
          ? {
              ...chatItem,
              listMessage: chatItem.listMessage.map((messItem) =>
                messItem.messageID == action.payload.messId
                  ? { ...messItem, isPinned: false }
                  : messItem
              ),
            }
          : chatItem
      );

      return state;
    },
    increaseNotify: (state, action) => {
      state.notifyMessage += 1;
    },
    decreaseNotify: (state, action) => {
      state.notifyMessage -= 1;
    },
    resetNotifyCountChat: (state, action) => {
      const { chatId } = action.payload;
      const conversation = state.chatList.find((i) => i.chatID == chatId);
      const totalNotify = state.chatList.reduce(
        (total, current) => total + current.unread,
        0
      );
      state.notifyMessage = totalNotify - conversation.unread;
    },
    addGroupChat: (state, action) => {
      state.groupChats.push(action.payload);
    },
    removeMessageChat: (state, action) => {
      const { chatId, messId, phoneRemove } = action.payload;
      // tìm chat item có tin nhắn remove
      const chatItem = state.chatList.find((item) => item.chatID == chatId);

      // tìm message được remove
      const updateListMessageChatItem = chatItem.listMessage.map((item) =>
        item.messageID == messId
          ? {
              ...item,
              phoneMemberDelete: [...item.phoneMemberDelete, phoneRemove],
            }
          : item
      );

      // update lại chatList
      state.chatList = state.chatList.map((item) =>
        item.chatID == chatId
          ? {
              ...item,
              listMessage: [...updateListMessageChatItem],
            }
          : item
      );
      return state;
    },
    updateChatList(state, action) {
      state.chatList = [action.payload, ...state.chatList];
    },
    initChatItem: (state, action) => {
      state.chatItem = action.payload;
      return state;
    },
    updateTimeLastReadChatItem: (state, action) => {
      const { chatID, timeLastRead } = action.payload;
      state.chatList = state.chatList.map((item) =>
        item.chatID == chatID
          ? {
              ...item,
              timeLastRead: timeLastRead,
            }
          : item
      );
      state.chatItem = { ...state.chatItem, timeLastRead: timeLastRead };
      return state;
    },
    removeMemberInGroup: (state, action) => {
      const { chatID, phoneRemove } = action.payload;
      state.chatList = state.chatList.map((item) =>
        item.chatID == chatID
          ? {
              ...item,
              member: item.member.filter(
                (memberItem) => memberItem.phone != phoneRemove
              ),
            }
          : item
      );
      state.chatItem = {
        ...state.chatItem,
        member: state.chatItem.member.filter(
          (memberItem) => memberItem.phone != phoneRemove
        ),
      };
    },
    addMemberToGroup: (state, action) => {
      const { chatID, phoneMemberAdd } = action.payload;
      state.chatList = state.chatList.map((item) => {
        if (item.chatID === chatID) {
          return {
            ...item,
            member: [
              ...item.member,
              {
                userID: phoneMemberAdd.userID,
                name: phoneMemberAdd.name,
                avatar: phoneMemberAdd.avatar,
                phone: phoneMemberAdd.phone,
              },
            ],
          };
        }
        return item;
      });
      state.chatItem = {
        ...state.chatItem,
        member: [
          ...state.chatItem.member,
          {
            userID: phoneMemberAdd.userID,
            name: phoneMemberAdd.name,
            avatar: phoneMemberAdd.avatar,
            phone: phoneMemberAdd.phone,
          },
        ],
      };
      return state;
    },
    resetChatItem: (state, action) => {
      state.chatItem = {};
    },
    addNewMessageInListMessageChatItem: (state, action) => {
      state.chatList = state.chatList.map((item) =>
        item.chatID == action.payload.chatID
          ? {
              ...item,
              unread: 0,
              listMessage: [
                {
                  ...action.payload,
                },
                ...(item.listMessage || []),
              ],
              lastMessage: action.payload.content,
              time: action.payload.time,
            }
          : item
      );

      state.chatItem = {
        ...state.chatItem,
        listMessage: [
          {
            ...action.payload,
          },
          ...state.chatItem.listMessage,
        ],
      };
      return state;
    },
    removeConversation: (state, action) => {
      const { chatID } = action.payload;
      state.chatList = state.chatList.filter((item) => item.chatID != chatID);
    },
    updateTypeConversation: (state, action) => {
      const { chatID, type, updateAt, createAt } = action.payload;
      state.chatList = state.chatList.map((item) => {
        if (item.chatID === chatID) {
          return {
            ...item,
            updateAt: updateAt,
            createAt: createAt,
            type: type,
          };
        }
        return item;
      });

      state.chatItem = {
        ...state.chatItem,
        updateAt: updateAt,
        createAt: createAt,
        type: type,
      };
    },
    addMemberWating: (state, action) => {
      const { chatID, phoneMemberAdd } = action.payload;
      const chatListCopy = [...state.chatList];
      const indexChatItemHaveNewMember = state.chatList.findIndex(
        (item) => item.chatID == chatID
      );
      if (indexChatItemHaveNewMember != -1) {
        chatListCopy[indexChatItemHaveNewMember].memberWaitApproval.push({
          userID: phoneMemberAdd.userID,
          name: phoneMemberAdd.name,
          avatar: phoneMemberAdd.avatar,
          phone: phoneMemberAdd.phone,
        });
      }
      state.chatList = [...chatListCopy];

      if (Object.keys(state.chatItem).length !== 0) {
        state.chatItem = {
          ...state.chatItem,
          memberWaitApproval: [
            ...(state.chatItem.memberWaitApproval || []),
            {
              userID: phoneMemberAdd.userID,
              name: phoneMemberAdd.name,
              avatar: phoneMemberAdd.avatar,
              phone: phoneMemberAdd.phone,
            },
          ],
        };
      }

      return state;
    },
    approveMemberToGroup: (state, action) => {
      const { chatID, phoneMemberAdd } = action.payload;
      state.chatList = state.chatList.map((item) => {
        if (item.chatID === chatID) {
          return {
            ...item,
            memberWaitApproval: [],
            member: [
              ...item.member,
              {
                userID: phoneMemberAdd.userID,
                name: phoneMemberAdd.name,
                avatar: phoneMemberAdd.avatar,
                phone: phoneMemberAdd.phone,
              },
            ],
          };
        }
        return item;
      });
      state.chatItem = {
        ...state.chatItem,
        memberWaitApproval: [],
        member: [
          ...state.chatItem.member,
          {
            userID: phoneMemberAdd.userID,
            name: phoneMemberAdd.name,
            avatar: phoneMemberAdd.avatar,
            phone: phoneMemberAdd.phone,
          },
        ],
      };
      return state;
    },
    updateBackground: (state, action) => {
      const { chatID, background } = action.payload;
      const newChatList = [...state.chatList];
      const indexChatItem = newChatList.findIndex(
        (item) => item.chatID == chatID
      );
      if (indexChatItem != -1) {
        newChatList[indexChatItem].background = background;
      }
      state.chatList = newChatList;
      state.chatItem = {
        ...newChatList[indexChatItem],
        avatar: state.chatItem.avatar,
      };
    },
    sortChatList: (state, action) => {
      state.chatList = [...action.payload];
    },
    addTransferMessageToOtherChat: (state, action) => {
      state.chatList = state.chatList.map((item) =>
        item.chatID == action.payload.chatID
          ? {
              ...item,
              unread: 0,
              listMessage: [
                {
                  ...action.payload,
                },
                ...(item.listMessage || []),
              ],
              lastMessage: action.payload.content,
              time: action.payload.time,
            }
          : item
      );
    },
    updateNameGroup: (state, action) => {
      const { chatId, nameChat } = action.payload;

      let chatListCopy = [...state.chatList];
      const indexChatItem = chatListCopy.findIndex((i) => i.chatID == chatId);
      if (indexChatItem != -1) {
        chatListCopy[indexChatItem].nameChat = nameChat;
        chatListCopy[indexChatItem].name = nameChat;
      }

      state.chatList = [...chatListCopy];
      state.chatItem = chatListCopy[indexChatItem];
    },
    updateAvatarGroup: (state, action) => {
      const { chatId, avatar } = action.payload;

      let chatListCopy = [...state.chatList];
      const indexChatItem = chatListCopy.findIndex((i) => i.chatID == chatId);
      if (indexChatItem != -1) {
        chatListCopy[indexChatItem].avatar = avatar;
        chatListCopy[indexChatItem].image.uri = avatar;
      }

      state.chatList = [...chatListCopy];
      state.chatItem = chatListCopy[indexChatItem];
    },
    switchLeaderGroup: (state, action) => {
      const { phoneLeader } = action.payload;
      state.chatItem = {
        ...state.chatItem,
        phoneLeader: phoneLeader,
      };

      const indexChatItem = state.chatList.findIndex(
        (i) => i.chatID == state.chatItem.chatID
      );
      let chatListCopy = [...state.chatList];
      if (indexChatItem != -1) {
        chatListCopy[indexChatItem].phoneLeader = phoneLeader;
      }
      state.chatList = [...chatListCopy];
    },
    updateMemberWhenReceiveNotify: (state, action) => {
      const { chatId, members } = action.payload;
      if (Object.keys(state.chatItem).length != 0) {
        let chatItemCopy = { ...state.chatItem };
        chatItemCopy = {
          ...chatItemCopy,
          member: members,
        };
        state.chatItem = { ...chatItemCopy };
      }
      let chatListCopy = [...state.chatList];
      const indexChatItem = chatListCopy.findIndex((i) => i.chatID == chatId);
      if (indexChatItem != -1) {
        chatListCopy[indexChatItem].member = [...members];
      }
      state.chatList = [...chatListCopy];
    },
    updateNameSingleChat: (state, action) => {
      const { chatId, nameChat } = action.payload;
      const chatIndex = state.chatList.findIndex(
        (chat) => chat.chatID === chatId
      );
      if (chatIndex !== -1) {
        state.chatList[chatIndex].nameChat = nameChat;
      }

      if (state.chatItem?.chatID === chatId) {
        state.chatItem.nameChat = nameChat;
      }
    },
    updateMessageReactions: (state, action) => {
      const {
        chatID,
        messageID,
        reactions = [],
        currentUserID,
      } = action.payload;

      state.chatList = state.chatList.map((chat) => {
        if (chat.chatID === chatID) {
          const updatedMessages = chat.listMessage.map((msg) => {
            if (msg.messageID === messageID) {
              return {
                ...msg,
                reactions,
                hasReacted: reactions.some((r) => r.userID === currentUserID),
                reaction:
                  reactions.length > 0
                    ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
                    : null,
              };
            }
            return msg;
          });

          return {
            ...chat,
            listMessage: updatedMessages,
          };
        }
        return chat;
      });
    },
    pinChat: (state, action) => {
      const { chatId } = action.payload;
      const indexChatItemChoose = state.chatList.findIndex(
        (t) => t.chatID == chatId
      );
      if (indexChatItemChoose != -1) {
        let chatItem = state.chatList[indexChatItemChoose];
        chatItem.pinned = true;
        state.chatItem[indexChatItemChoose] = { ...chatItem };
        let updateChatList = state.chatList.filter((i) => i.chatID != chatId);

        state.mapPinChat.push({
          id: chatItem.chatID,
          indexBeforePin: indexChatItemChoose,
        });
        updateChatList = [chatItem, ...updateChatList];
        state.chatList = [...updateChatList];
      }
    },
    unPinChat: (state, action) => {
      const { chatId } = action.payload;
      const indexChatItemChoose = state.chatList.findIndex(
        (t) => t.chatID == chatId
      );
      if (indexChatItemChoose != -1) {
        let chatItem = state.chatList[indexChatItemChoose];
        chatItem.pinned = false;
        state.chatItem[indexChatItemChoose] = { ...chatItem };
        let updateChatList = state.chatList.filter((i) => i.chatID != chatId);
        if (state.mapPinChat.findIndex((i) => i.id == chatId) != -1) {
          let indexBeforePin = state.mapPinChat.find(
            (i) => i.id == chatId
          ).indexBeforePin;
          let beforeListChat = updateChatList.slice(0, indexBeforePin);
          let afterListChat = updateChatList.slice(
            indexBeforePin,
            state.chatList.length
          );
          state.chatList = [...beforeListChat, chatItem, ...afterListChat];
          let mapPinChatCopy = [...state.mapPinChat];
          state.mapPinChat = mapPinChatCopy.filter((i) => i.id != chatId);
        } else {
          updateChatList = [chatItem, ...updateChatList];
          state.chatList = [...updateChatList];
        }
      }
    },
    hiddenChat: (state, action) => {
      const { chatId } = action.payload;
      const indexChatHidden = state.chatList.findIndex(
        (i) => i.chatID == chatId
      );
      let chatListCopy = [...state.chatList];
      if (indexChatHidden != -1) {
        let chatItemHidden = state.chatList[indexChatHidden];
        chatItemHidden.isHidden = true;
        state.arrChatBeHidden = [
          ...(state.arrChatBeHidden || []),
          chatItemHidden,
        ];
        state.chatList = chatListCopy.filter((i) => i.chatID != chatId);
      }
    },
    unHiddenChat: (state, action) => {
      const { chatId } = action.payload;
      const chatItemHidden = state.arrChatBeHidden.find(
        (i) => i.chatID == chatId
      );
      let chatListHiddenCopy = [...state.arrChatBeHidden];

      chatItemHidden.isHidden = false;
      state.arrChatBeHidden = chatListHiddenCopy.filter(
        (i) => i.chatID != chatId
      );
      
      state.chatList = [...state.chatList, chatItemHidden];
      console.log(state.chatList)
    },
    initArrChatBeHidden: (state, action) => {
      state.arrChatBeHidden = [...action.payload]
    }
  },
});

export const {
  initChatList,
  addNewConversation,
  updateUnreadMessage,
  markChatAsRead,
  resetNotifyMessage,
  updateRevokedMessage,
  resetUnreadMessage,
  pinMessage,
  initListMessagePin,
  removeMessagePin,
  increaseNotify,
  decreaseNotify,
  resetNotifyCountChat,
  addGroupChat,
  removeMessageChat,
  updateChatList,
  initChatItem,
  updateTimeLastReadChatItem,
  removeMemberInGroup,
  resetChatItem,
  addNewMessageInListMessageChatItem,
  addMemberToGroup,
  removeConversation,
  updateTypeConversation,
  addMemberWating,
  approveMemberToGroup,
  updateBackground,
  sortChatList,
  addTransferMessageToOtherChat,
  updateNameGroup,
  updateAvatarGroup,
  switchLeaderGroup,
  updateMemberWhenReceiveNotify,
  updateNameSingleChat,
  updateMessageReactions,
  pinChat,
  unPinChat,
  hiddenChat, 
  unHiddenChat,
  initArrChatBeHidden
} = ChatReducer.actions;

export default ChatReducer.reducer;
