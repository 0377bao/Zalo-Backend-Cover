import { useEffect, useState } from "react";
import CartMessageItem from "./CartMessageItem";
import { cartMessages } from "data/data";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "app/store";
import {
  selectMessage,
  setMessages,
} from "features/cartMessage/cartMessageSlice";

function CartMessage() {
  const dispatch = useDispatch<AppDispatch>();
  // const messages = useSelector((state: RootState) => state.cartMessage.messages);
  // const activeTab = useSelector((state: RootState) => state.cartMessage.activeTab);

  const { messages, tempUnreadMessages, activeTab } = useSelector(
    (state: RootState) => state.cartMessage
  );
  const displayedMessages =
    activeTab === "unread" ? tempUnreadMessages : messages;

  useEffect(() => {
    dispatch(setMessages(cartMessages));
  }, [dispatch]);

  const filteredMessages =
    activeTab === "unread"
      ? messages.filter((item) => item.count > 0)
      : messages;

  const handleSelectMessage = (messageId: string) => {
    dispatch(selectMessage(messageId));
  };

  return (
    <div>
      {displayedMessages.map((message) => (
        <CartMessageItem
          key={message.id}
          {...message}
          onClick={() => handleSelectMessage(message.id)}
        />
      ))}
    </div>
  );
}

export default CartMessage;
