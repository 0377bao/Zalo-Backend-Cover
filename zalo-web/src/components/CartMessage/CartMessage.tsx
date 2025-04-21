import { useEffect, useState } from "react";
import CartMessageItem from "./CartMessageItem";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "app/store";
import { selectMessage } from "features/cartMessage/cartMessageSlice";

function CartMessage() {
  const dispatch = useDispatch<AppDispatch>();

  const { listChat, tempUnreadMessages, activeTab } = useSelector(
    (state: RootState) => state.cartMessage
  );
  const displayedMessages =
    activeTab === "unread" ? tempUnreadMessages : listChat;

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
