import { useEffect, useState } from "react";
import CartMessageItem from "./CartMessageItem";
import { cartMessages } from "data/data";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "app/store";
import { selectMessage, setMessages } from "features/cartMessage/cartMessageSlice";

function CartMessage() {

  const dispatch = useDispatch<AppDispatch>();
  const messages = useSelector((state: RootState) => state.cartMessage.messages);

  useEffect(() => {
    dispatch(setMessages(cartMessages));
  }, [dispatch]);

  const handleSelectMessage = (messageId: string) => {
    dispatch(selectMessage(messageId));
  };

  return ( 
    <div >
      {messages.map((message, index) => (
        <CartMessageItem
          // key={index}
          key={message.id}
          {...message}
          onClick={() => handleSelectMessage(message.id)} 
        />
      ))}
    </div>
   );
}

export default CartMessage;