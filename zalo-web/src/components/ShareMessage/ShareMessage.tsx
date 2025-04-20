import classNames from "classnames/bind";
import styles from "./ShareMessage.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, IoSearchOutline, TiDelete } from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";
import { UserProp } from "data/data";

const cx = classNames.bind(styles);

type ShareMessageProps = {
  onClose: () => void;
};

const friendList = [
  {
    userID: 16,
    name: "Thúy Kiều",
    dob: "2025-04-14T00:00:00.000Z",
    gender: false,
    avatar:
      "https://zaloclone.s3.ap-southeast-1.amazonaws.com/1744209073927-Discord-SD-640.jpg",
    phone: "0353426939",
  },
  {
    userID: 17,
    name: "Thúy Vân",
    dob: "2025-04-14T00:00:00.000Z",
    gender: false,
    avatar:
      "https://zaloclone.s3.ap-southeast-1.amazonaws.com/1744209073927-Discord-SD-640.jpg",
    phone: "0353426939",
  },
];

const ShareMessage = ({ onClose }: ShareMessageProps) => {
  const [selectedFriends, setSelectedFriends] = useState<UserProp[]>([]);

  // xử lý chọn bạn bè
  const handleSelectFriend = (friend: UserProp) => {
    const alreadySelected = selectedFriends.find(
      (f) => f.userID === friend.userID
    );

    if (alreadySelected) {
      setSelectedFriends((prev) =>
        prev.filter((f) => f.userID !== friend.userID)
      );
    } else {
      setSelectedFriends((prev) => [...prev, friend]);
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
              {friendList.map((friend, i) => (
                <label key={i} className={cx("friend-item")}>
                  <input
                    type="checkbox"
                    checked={selectedFriends.some(
                      (f) => f.userID === friend.userID
                    )}
                    onChange={() => handleSelectFriend(friend)}
                  />
                  <UserAvatar imgUrl={friend.avatar} size={40} />
                  <div className={cx("friend-name")}>{friend.name}</div>
                </label>
              ))}
            </div>

            {selectedFriends.length > 0 && (
              <div className={cx("select-friend-list")}>
                <h3>Đã chọn</h3>

                {selectedFriends.map((friend, index) => (
                  <div className={cx("select-friend-item")} key={index}>
                    <div className={cx("select-friend-item-content")}>
                      <UserAvatar imgUrl={friend.avatar} size={20} />
                      <span className={cx("member-name")}>{friend.name}</span>
                    </div>
                    <button
                      onClick={() =>
                        setSelectedFriends((prev) =>
                          prev.filter((f) => f.userID !== friend.userID)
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
