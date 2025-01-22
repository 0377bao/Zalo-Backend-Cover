import { useState } from "react";
import CartMessageItem, { CartMessageItemProps } from "./CartMessageItem";
import { cartMessages } from "data/data";

type CartMessageProps = {
  onMessageSelect: (messageId: string) => void;
};

function CartMessage({ onMessageSelect }: CartMessageProps) {

  return ( 
    <div >
      {cartMessages.map((message, index) => (
        <CartMessageItem
          key={index}
          id={message.id}
          imgUrl={message.imgUrl}
          name={message.name}
          content={message.content}
          time={message.time}
          count={message.count}
          onClick={() => onMessageSelect(message.id)} 
        />
      ))}
    </div>
   );
}

export default CartMessage;