import classNames from "classnames/bind";
import styles from "./RemoveMemberGroup.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, TiDelete } from "../icons/icons";
import { ChatItem, Member, UserProp } from "data/data";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "app/store";
import { f } from "react-router/dist/development/fog-of-war-DLtn2OLr";
import { socketNotification } from "config/socketNotification";

const cx = classNames.bind(styles);

type RemoveMemberGroupProps = {
  onClose: () => void;
  chat?: ChatItem;
};

const RemoveMemberGroup = ({ onClose, chat }: RemoveMemberGroupProps) => {
  const [selectedFriends, setSelectedFriends] = useState<Member[]>([]);
  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  const token = localStorage.getItem("accessToken") || null;
  // xử lý chọn thành viên
  const handleSelectFriend = (friend: Member) => {
    const alreadySelected = selectedFriends.find(
      (f) => f.userID === friend.userID
    );
    if (!alreadySelected) {
      setSelectedFriends([...selectedFriends, friend]);
    }
  };
  // xử lý xóa thành viên
  const handleDeleteMember = (friend: Member) => {
    setSelectedFriends((prev) =>
      prev.filter((f) => f.userID !== friend.userID)
    );
  };

  // xử lý xác nhận xóa thành viên
  const handleConfirmDelete = () => {
    // Gửi yêu cầu xóa thành viên đến server
    // axiosInstance.post("/remove-member", { members: selectedFriends });
    // Sau khi xóa thành công, đóng modal
    if (selectedFriends.length === 0) {
      alert("Vui lòng chọn thành viên để xóa.");
      return;
    }
    selectedFriends.forEach((friend) => {
      socketNotification.emit("delete member to group chat", {
        phoneSender: currentUser.phone,
        chatID: chat?.chatID,
        phoneDelete: friend.phone,
        userID: currentUser.userID,
        token,
      });
    });
    onClose();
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
                    disabled={friend.userID === currentUser.userID}
                    onChange={() => handleSelectFriend(friend)}
                    checked={selectedFriends.some(
                      (f) => f.userID === friend.userID
                    )}
                  />
                  <UserAvatar imgUrl={friend.avatar + ""} size={40} />
                  <span className={cx("member-name")}>
                    {friend.userID === currentUser.userID
                      ? friend.name + "  -(NT)"
                      : friend.name}
                  </span>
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

                    <button
                      onClick={() => {
                        handleDeleteMember(friend);
                      }}
                    >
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
          <button className={cx("create-btn")} onClick={handleConfirmDelete}>
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default RemoveMemberGroup;
