import { useState } from "react";
import classNames from "classnames/bind";
import styles from "./Messages.module.scss";
import { Link } from "react-router-dom";
import SearchBar from "components/SearchBar/SearchBar";
import IconWrapper from "components/icons/IconWrapper";
import {
  IoIosArrowDown,
  HiMiniEllipsisHorizontal,
} from "components/icons/icons";
import CartMessage from "components/CartMessage/CartMessage";

const cx = classNames.bind(styles);

type LeftContentProps = {
  onMessageSelect: (messageId: string) => void;
};

function Messages({ onMessageSelect }: LeftContentProps) {

  return (
    <div className={cx("messages-container")}>
      <div>
        <SearchBar />
        <div className={cx("tabs-main")}>
          <div className={cx("tab-main-left")}>
            <Link to="/messages">All</Link>
            <Link to="/messages">Unread</Link>
          </div>
          <div className={cx("tab-main-right")}>
            <div className={cx("labels")}>
              <span>Labels</span>
              <IconWrapper icon={IoIosArrowDown} size={18} color="#000" />
            </div>
            <div className={cx("more")}>
              <IconWrapper
                icon={HiMiniEllipsisHorizontal}
                size={18}
                color="#000"
              />
            </div>
          </div>
        </div>
      </div>

      <div>
        <CartMessage onMessageSelect={onMessageSelect} />
      </div>
    </div>
  );
}

export default Messages;
