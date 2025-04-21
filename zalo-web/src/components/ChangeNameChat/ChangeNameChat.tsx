import classNames from "classnames/bind";
import styles from "./ChangeNameChat.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose } from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";
import { ChatItem } from "data/data";
import { ChatItemCard } from "features/cartMessage/cartMessageSlice";
import axiosInstance from "config/api";
import { socketNotification } from "config/socketNotification";
import { useSelector } from "react-redux";
import { RootState } from "app/store";

const cx = classNames.bind(styles);

type ChangeNameChatProps = {
  onClose: () => void;
  chat?: ChatItemCard;
};

const ChangeNameChat = ({ onClose, chat }: ChangeNameChatProps) => {
  // lấy thông tin người dùng từ redux
  const user = useSelector((state: RootState) => state.user);

  const [nameChat, setNameChat] = useState<string>(
    chat?.chatItem.nameChat || ""
  );
  const [avatarChat, setAvatarChat] = useState<File>();
  const [avatarUrl, setAvatarUrl] = useState<string>(
    chat?.chatItem.avatar || ""
  );

  console.log("chat", chat);

  // hàm xử lý xác nhận cập nhật thông tin
  const handleUpdateInfo = async () => {
    let avatar;

    // upload avatar lên s3
    if (avatarChat) {
      const formData = new FormData();
      formData.append("file", avatarChat);
      console.log(formData.get("file"));

      try {
        const response = await axiosInstance.post(
          `/storage-service/api/file/post-file`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        avatar = response.data.fileUrl;
      } catch (error) {
        console.error("Lỗi khi tải lên ảnh:", error);
        return;
      }
    } else {
      avatar = chat?.chatItem.avatar;
    }

    // gọi api cập nhật avatar nhóm
    try {
      socketNotification.emit("update avatar group", {
        userID: user?.userID,
        token: localStorage.getItem("accessToken"),
        chatID: chat?.chatItem.chatID,
        avatar: avatar,
        phoneSender: user?.phone,
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật avatar nhóm:", error);
    }

    // gọi api cập nhật tên nhóm
    console.log("name", nameChat);
    try {
      socketNotification.emit("update name group", {
        userID: user?.userID,
        token: localStorage.getItem("accessToken"),
        chatID: chat?.chatItem.chatID,
        name: nameChat,
        phoneSender: user?.phone,
      });

      onClose();
    } catch (error) {
      console.error("Lỗi khi cập nhật tên nhóm:", error);
    }
  };

  return (
    <div className={cx("change-name-chat")}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          <h3>Đổi tên nhóm</h3>
          <button onClick={onClose} className={cx("icon-btn")}>
            <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
          </button>
        </div>
        <div className={cx("modal-body")}>
          <div className={cx("group-avatar")}>
            <label htmlFor="avatar-upload">
              <UserAvatar imgUrl={avatarUrl} size={70} />
            </label>
            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  if (file) {
                    const url = URL.createObjectURL(file);
                    setAvatarUrl(url);
                    setAvatarChat(file);
                  }
                }
              }}
            />
          </div>
          <p className={cx("note-text")}>
            Bạn có chắn chắc muốn đổi tên nhóm, khi xác nhận tên nhóm mới sẽ
            hiển thị với tất cả thành viên.
          </p>
          <input
            type="text"
            className={cx("namegroup-input")}
            placeholder="Nhập tên nhóm..."
            value={nameChat}
            onChange={(e) => setNameChat(e.target.value)}
          />
        </div>
        <div className={cx("modal-footer")}>
          <button className={cx("cancel-btn")} onClick={onClose}>
            Hủy
          </button>
          <button className={cx("create-btn")} onClick={handleUpdateInfo}>
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangeNameChat;
