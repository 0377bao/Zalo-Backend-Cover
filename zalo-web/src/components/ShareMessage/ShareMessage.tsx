import classNames from "classnames/bind";
import styles from "./ShareMessage.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, IoSearchOutline, TiDelete } from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";
import { ChatItem, UserProp } from "data/data";
import { useSelector } from "react-redux";
import { RootState } from "app/store";

const cx = classNames.bind(styles);

type ShareMessageProps = {
  onClose: () => void;
};

const ShareMessage = ({ onClose }: ShareMessageProps) => {
  const [selectedChat, setSelectedChat] = useState<ChatItem[]>([]);
  const { listChat } = useSelector((state: RootState) => state.cartMessage);
  // xử lý chọn bạn bè
  const handleSelectFriend = (chat: ChatItem) => {
    const alreadySelected = selectedChat.find((c) => c.chatID === chat.chatID);

    if (alreadySelected) {
      setSelectedChat((prev) => prev.filter((c) => c.chatID !== chat.chatID));
    } else {
      setSelectedChat((prev) => [...prev, chat]);
    }
  };

  return (
    <div className={cx("share-message")}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          <h3>Chia sẻ</h3>
          <button onClick={onClose} className={cx("icon-btn")}>
            <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
          </button>
        </div>
        <div className={cx("modal-body")}>
          <div className={cx("search-bar")}>
            <IconWrapper icon={IoSearchOutline} size={18} color="#5a6981" />
            <input type="search" placeholder="Tìm kiếm..." />
          </div>

          <div className={cx("select-member")}>
            <div className={cx("friend-list")}>
              {listChat.map((chat, i) => (
                <label key={i} className={cx("friend-item")}>
                  <input
                    type="checkbox"
                    checked={selectedChat.some(
                      (c) => c.chatID === chat.chatItem.chatID
                    )}
                    onChange={() => handleSelectFriend(chat.chatItem)}
                  />
                  <UserAvatar imgUrl={chat.chatItem.avatar + ""} size={40} />
                  <div className={cx("friend-name")}>
                    {chat.chatItem.nameChat}
                  </div>
                </label>
              ))}
            </div>

            {selectedChat.length > 0 && (
              <div className={cx("select-friend-list")}>
                <h3>Đã chọn</h3>

                {selectedChat.map((chat, index) => (
                  <div className={cx("select-friend-item")} key={index}>
                    <div className={cx("select-friend-item-content")}>
                      <UserAvatar imgUrl={chat.avatar + ""} size={20} />
                      <span className={cx("member-name")}>{chat.nameChat}</span>
                    </div>
                    <button
                      onClick={() =>
                        setSelectedChat((prev) =>
                          prev.filter((c) => c.chatID !== chat.chatID)
                        )
                      }
                    >
                      <IconWrapper
                        icon={AiOutlineClose}
                        color="#000"
                        size={16}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={cx("mes-send-container")}>
            <div className={cx("mes-preview")}>
              <span>Chia sẻ tin nhắn</span>
              <p>Tin nhắn cần chia sẻ</p>
            </div>

            <div className={cx("mes-send")}>
              <input type="text" placeholder="Nhập tin nhắn..." />
            </div>
          </div>
        </div>
        <div className={cx("modal-footer")}>
          <button className={cx("cancel-btn")} onClick={onClose}>
            Hủy
          </button>
          <button className={cx("create-btn")}>Chia sẻ</button>
        </div>
      </div>
    </div>
  );
};

export default ShareMessage;
