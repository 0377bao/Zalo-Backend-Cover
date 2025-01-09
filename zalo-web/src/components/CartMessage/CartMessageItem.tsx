import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./CartMessageItem.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";

const cx = classNames.bind(styles);

export type CartMessageItemProps = {
  imgUrl: string;
  name: string;
  content: string;
  time: string;
  count: number;
};

function CartMessageItem({
  imgUrl,
  name,
  content,
  time,
  count,
}: CartMessageItemProps) {
  const [isCountVisible, setIsCountVisible] = useState<boolean>(true);

  const handleCountClick: () => void = () => {
    setIsCountVisible(false);
  };

  return (
    <div
      className={cx("cart-message-item-container")}
      onClick={handleCountClick}
    >
      <UserAvatar imgUrl={imgUrl} />
      <div className={cx("info")}>
        <p className={cx("name")}>{name}</p>
        <p className={cx("content")}>{content}</p>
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
