import classNames from "classnames/bind";
import styles from "./TransferLeader.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose } from "components/icons/icons";
import { ChatItem, Member } from "data/data";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useSelector } from "react-redux";
import { RootState } from "app/store";
import { useState } from "react";

const cx = classNames.bind(styles);

type TransferLeaderProps = {
  onClose: () => void;
  chat?: ChatItem;
};

const TransferLeader = ({ onClose, chat }: TransferLeaderProps) => {
  const user = useSelector((state: RootState) => state.user);
  const [selectedFriend, setSelectedFriend] = useState<Member | null>(null);

  console.log("selectedFriend", selectedFriend?.phone);

  return (
    <div className={cx("transfer-leader")}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          <h3>Chuyển quyền nhóm trưởng</h3>
          <button onClick={onClose} className={cx("icon-btn")}>
            <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
          </button>
        </div>
        <div className={cx("modal-body")}>
          <div className={cx("friend-list")}>
            {chat?.member
              .filter((friend) => friend.phone !== user?.phone)
              .map((friend, index) => (
                <div className={cx("friend-item")} key={index}>
                  <input
                    type="radio"
                    name="member"
                    checked={selectedFriend?.userID === friend.userID}
                    onChange={() => setSelectedFriend(friend)}
                  />
                  <UserAvatar imgUrl={friend.avatar + ""} />
                  <span className={cx("member-name")}>{friend.name}</span>
                </div>
              ))}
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

export default TransferLeader;
