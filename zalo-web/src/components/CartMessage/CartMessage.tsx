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
import { ChatItem, UserProp } from "data/data";
import { socketNotification } from "config/socketNotification";
import { setNotificationAccept } from "features/notification/notificationSlice";

function CartMessage() {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.user) as UserProp;
  const { listChat, tempUnreadMessages, activeTab } = useSelector(
    (state: RootState) => state.cartMessage
  );

  const [displayedMessages, setDisplayedMessages] = useState<ChatItemCard[]>(
    activeTab === "unread" ? tempUnreadMessages : listChat
  );

  const handleSelectMessage = (chatId: string) => {
    dispatch(selectMessage(chatId));
  };

  useEffect(() => {
    const rawMessages = activeTab === "unread" ? tempUnreadMessages : listChat;
    const sortChat = [...rawMessages].sort((a, b) => {
      return (b.chatItem.isPin ? 1 : 0) - (a.chatItem.isPin ? 1 : 0);
    });
    console.log("sorted listChat", listChat);
    setDisplayedMessages(sortChat);
  }, [listChat, tempUnreadMessages]);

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
