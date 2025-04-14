import { useEffect, useState } from "react";
import CartMessageItem from "./CartMessageItem";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "app/store";
import {
  ChatItemCard,
  selectMessage,
  setMessages,
} from "features/cartMessage/cartMessageSlice";
import axiosInstance from "config/api";
import { ChatItem } from "data/data";

function CartMessage() {
  const dispatch = useDispatch<AppDispatch>();

  const { listChat, tempUnreadMessages, activeTab } = useSelector(
    (state: RootState) => state.cartMessage
  );
  const user = useSelector((state: RootState) => state.user);

  const displayedMessages =
    activeTab === "unread" ? tempUnreadMessages : listChat;
  const seletectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );
  // lấy danh sách chat từ api
  useEffect(() => {
    const fetchListChat = async () => {
      const response = await axiosInstance.get(
        `/chat-service/api/chat/get-group-chat/${user?.phone}`
      );

      const data: ChatItem[] = response.data.listChat;
      if (!data) return;
      const updatedListChat: ChatItemCard[] = data.map((chat) => {
        const chatItem = listChat.find(
          (item) => item.chatItem.chatID === chat.chatID
        );
        return {
          chatItem: chat,
          count: chatItem ? chatItem.count : 0,
        };
      });
      dispatch(setMessages(updatedListChat));
    };
    fetchListChat();
  }, [dispatch, seletectedMessageId]);
  const handleSelectMessage = (chatId: string) => {
    dispatch(selectMessage(chatId));
  };

  return (
    <div>
      {displayedMessages.map((chat) => (
        <CartMessageItem
          key={chat.chatItem.chatID}
          chatCard={chat}
          onClick={() => handleSelectMessage(chat.chatItem.chatID)}
        />
      ))}
    </div>
  );
}

export default CartMessage;
