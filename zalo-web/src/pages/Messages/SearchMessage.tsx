import classNames from "classnames/bind";
import styles from "./SearchMessage.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { IoSearchOutline } from "components/icons/icons";
import { useState } from "react";

const cx = classNames.bind(styles);

function SearchMessage() {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  return (
    <div className={cx("search-message")}>
      <div className={cx("header")}>
        <p>Tìm kiếm trong trò chuyện</p>
      </div>
      <div className={cx("search-bar", { focused: isFocused })}>
        <IconWrapper icon={IoSearchOutline} size={20} color="#000" />
        <input
          type="search"
          placeholder="Tìm kiếm"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </div>
    </div>
  );
}

export default SearchMessage;
