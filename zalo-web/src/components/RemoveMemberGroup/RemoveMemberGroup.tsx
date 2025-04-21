import classNames from "classnames/bind";
import styles from "./RemoveMemberGroup.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, TiDelete } from "../icons/icons";
import { ChatItem, Member } from "data/data";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";

const cx = classNames.bind(styles);

type RemoveMemberGroupProps = {
  onClose: () => void;
  chat?: ChatItem;
};

const RemoveMemberGroup = ({ onClose, chat }: RemoveMemberGroupProps) => {
  const [selectedFriends, setSelectedFriends] = useState<Member[]>(
    chat?.member || []
  );

  // xử lý chọn bạn bè
  const handleSelectFriend = (friend: Member) => {
    const alreadySelected = selectedFriends.find(
      (f) => f.userID === friend.userID
    );
    if (!alreadySelected) {
      setSelectedFriends([...selectedFriends, friend]);
    }
  };

  return (
    <div className={cx("remove-member-group")}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          <h3>Xóa thành viên nhóm</h3>
          <button onClick={onClose} className={cx("icon-btn")}>
            <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
          </button>
        </div>
        <div className={cx("modal-body")}>
          <div className={cx("select-member")}>
            <div className={cx("friend-list")}>
              {chat?.member.map((friend, index) => (
                <div className={cx("friend-item")} key={index}>
                  <input
                    type="radio"
                    checked={selectedFriends.some(
                      (f) => f.userID === friend.userID
                    )}
                    onChange={() => handleSelectFriend(friend)}
                  />
                  <UserAvatar imgUrl={friend.avatar + ""} size={40} />
                  <span className={cx("member-name")}>{friend.name}</span>
                </div>
              ))}
            </div>

            {selectedFriends.length > 0 && (
              <div className={cx("select-friend-list")}>
                <h3>Đã chọn</h3>

                {selectedFriends.map((friend, index) => (
                  <div className={cx("select-friend-item")} key={index}>
                    <div className={cx("select-friend-item-content")}>
                      <UserAvatar imgUrl={friend.avatar + ""} size={20} />
                      <span
                        className={cx("member-name")}
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: "100px",
                        }}
                      >
                        {friend.name}
                      </span>
                    </div>
                    <button>
                      <IconWrapper icon={TiDelete} color="#0045ad" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className={cx("modal-footer")}>
          <button className={cx("cancel-btn")} onClick={onClose}>
            Hủy
          </button>
          <button className={cx("create-btn")}>Xác nhận</button>
        </div>
      </div>
    </div>
  );
};

export default RemoveMemberGroup;
