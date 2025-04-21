import classNames from "classnames/bind";
import styles from "./TransferLeader.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose } from "components/icons/icons";
import { ChatItem, Member } from "data/data";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { useState } from "react";
import { socketNotification } from "config/socketNotification";
import { changeLeader } from "features/cartMessage/cartMessageSlice";

const cx = classNames.bind(styles);

type TransferLeaderProps = {
  onClose: () => void;
  chat?: ChatItem;
};

const TransferLeader = ({ onClose, chat }: TransferLeaderProps) => {
  const user = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const [selectedFriend, setSelectedFriend] = useState<Member | null>(null);
  const token = localStorage.getItem("accessToken") || null;
  console.log("selectedFriend", selectedFriend?.phone);

  // Xử lý xác nhận chuyển quyền nhóm trưởng
  const handleChangeLeader = (phone: string | undefined) => {
    if (!chat || !user || !phone) return;
    console.log("Đổi trưởng nhóm thành:", phone);
    socketNotification.emit("switch permission leader", {
      phoneSender: user.phone,
      chatID: chat.chatID,
      userID: user.userID,
      token: token,
      newPhoneLeader: phone,
    });
    dispatch(
      changeLeader({
        chatID: chat.chatID,
        memberLeader: phone,
      })
    );
    onClose();
  };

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
          <button
            className={cx("create-btn")}
            onClick={() => handleChangeLeader(selectedFriend?.phone)}
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransferLeader;
