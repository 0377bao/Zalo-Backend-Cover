import CartMessageItem, { CartMessageItemProps } from "./CartMessageItem";

const cartMessages: CartMessageItemProps[] = [
  {
    imgUrl: "https://s120-ava-talk.zadn.vn/6/b/3/4/3/120/4f6d5874590954d04842fc06927faacf.jpg",
    name: "Thúy Kiều",
    content: "You: Ok",
    time: "1 minute",
    count: 5,
  },
  {
    imgUrl: "https://s120-ava-talk.zadn.vn/0/4/0/8/3/120/25ca4267ecd8fe6e7fed7e0988ddd116.jpg",
    name: "Trọng Đạt",
    content: "You: Let's meet tomorrow",
    time: "2 hours",
    count: 3,
  },
  {
    imgUrl: "https://s120-ava-talk.zadn.vn/2/5/7/0/10/120/b5e5409ae95a9b52cf374927ed73f2f9.jpg",
    name: "Bủ Ngao",
    content: "You: Sure, see you then!",
    time: "3 hours",
    count: 10,
  },
  {
    imgUrl: "https://s120-ava-talk.zadn.vn/3/0/2/0/4/120/66e5ef82d7f4439ddd274aa8b4d84206.jpg",
    name: "Mạnh Hiếu",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 1,
  },
  {
    imgUrl: "https://s120-ava-talk.zadn.vn/1/b/8/9/20/120/ebe62103cf790e2e718668b65677f54f.jpg",
    name: "Đồng Mạnh Dũng",
    content: "You: I'm on my way",
    time: "4 hours",
    count: 0,
  },
];

function CartMessage() {
  return ( 
    <div >
      {cartMessages.map((message, index) => (
        <CartMessageItem
          key={index}
          imgUrl={message.imgUrl}
          name={message.name}
          content={message.content}
          time={message.time}
          count={message.count}
        />
      ))}
    </div>
   );
}

export default CartMessage;