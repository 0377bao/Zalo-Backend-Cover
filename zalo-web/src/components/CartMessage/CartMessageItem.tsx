import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./CartMessageItem.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useDispatch, useSelector } from "react-redux";
import { selectMessage } from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";

const cx = classNames.bind(styles);

export type CartMessageItemProps = {
  id: string;
  imgUrl: string;
  name: string;
  content: string;
  time: string;
  count: number;
  onClick?: () => void;
};

function CartMessageItem({
  id,
  imgUrl,
  name,
  content,
  time,
  onClick,
}: CartMessageItemProps) {
  const dispatch = useDispatch();

  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );

  const count = useSelector(
    (state: RootState) =>
      state.cartMessage.messages.find((msg) => msg.id === id)?.count || 0
  );

  const isSelected = selectedMessageId === id;

  const handleClick: () => void = () => {
    dispatch(selectMessage(id));
    if (onClick) onClick();
  };

  return (
    <div
      className={cx("cart-message-item-container", { selected: isSelected })}
      onClick={handleClick}
    >
      <UserAvatar imgUrl={imgUrl} />
      <div className={cx("info", { highlighted: count > 0 })}>
        <p className={cx("name")}>{name}</p>
        <span className={cx("content")}>{content}</span>
      </div>
      <div className={cx("time-container", { highlighted: count > 0 })}>
        <p className={cx("time")}>{time}</p>
        {count > 0 && (
          <div className={cx("count")}>{count > 5 ? "5+" : count}</div>
        )}
      </div>
    </div>
  );
}

export default CartMessageItem;
