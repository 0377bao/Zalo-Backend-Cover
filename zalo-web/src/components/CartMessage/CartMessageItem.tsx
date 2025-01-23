import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./CartMessageItem.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";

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
  count,
  onClick,
}: CartMessageItemProps) {
  const [isCountVisible, setIsCountVisible] = useState<boolean>(true);

  const handleClick: () => void = () => {
    setIsCountVisible(false);
    if (onClick) onClick();
  };

  return (
    <div
      className={cx("cart-message-item-container")}
      onClick={handleClick}
    >
      <UserAvatar imgUrl={imgUrl} />
      <div className={cx("info")}>
        <p className={cx("name")}>{name}</p>
        <span className={cx("content")}>{content}</span>
      </div>
      <div className={cx("time")}>
        <p>{time}</p>
        {isCountVisible && count > 0 && (
          <div className={cx("count")}>{count > 5 ? "5+" : count}</div>
        )}
      </div>
    </div>
  );
}

export default CartMessageItem;
