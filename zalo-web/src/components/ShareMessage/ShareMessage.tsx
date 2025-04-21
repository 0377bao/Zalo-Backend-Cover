import classNames from "classnames/bind";
import styles from "./ShareMessage.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineClose,
  BiSolidFileDoc,
  IoSearchOutline,
  TiDelete,
} from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";
import { ChatItem, MessageItem, UserProp } from "data/data";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import {
  addMessageToChat,
  selectMessage,
} from "features/cartMessage/cartMessageSlice";
import { socketNotification } from "config/socketNotification";

const cx = classNames.bind(styles);

type ShareMessageProps = {
  mes: MessageItem;
  onClose: () => void;
};

const ShareMessage = ({ mes, onClose }: ShareMessageProps) => {
  const [selectedChat, setSelectedChat] = useState<ChatItem[]>([]);
  const { listChat, selectedMessageId } = useSelector(
    (state: RootState) => state.cartMessage
  );
  const chatItem = listChat.find(
    (chatItem) => chatItem.chatItem.chatID === selectedMessageId
  );
  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  const token = localStorage.getItem("accessToken");

  // xử lý chọn bạn bè
  const handleSelectFriend = (chat: ChatItem) => {
    const alreadySelected = selectedChat.find((c) => c.chatID === chat.chatID);

    if (alreadySelected) {
      setSelectedChat((prev) => prev.filter((c) => c.chatID !== chat.chatID));
    } else {
      setSelectedChat((prev) => [...prev, chat]);
    }
  };

  // hàm xử lý khi nhấn nút chia sẻ
  const handleShare = () => {
    // xử lý chia sẻ tin nhắn ở đây
    console.log("Chia sẻ tin nhắn đến các bạn:", selectedChat);
    // gửi tin nhắn đến các bạn đã chọn
    selectedChat.forEach((chat) => {
      // thực hiện gửi tin nhắn đến từng bạn
      console.log(`Gửi tin nhắn đến ${chat.nameChat}`);
      const newMessage: {
        userID?: number;
        time: string;
        chatID: string;
        content: string;
        phoneSender: {
          phone?: string;
          name?: string;
          avatar: string;
          userID?: number;
        };
        type: string;
        token?: string;
        replyMessageID?: string;
      } = {
        userID: currentUser.userID,
        time: new Date().toISOString(),
        chatID: chat.chatID!,
        content: mes.content,
        phoneSender: {
          phone: currentUser.phone,
          name: currentUser.name,
          avatar: currentUser.avatar,
          userID: currentUser.userID,
        },
        type: mes.type, // Mặc định là tin nhắn văn bản
        token: token!,
        replyMessageID: mes.replyMessageID?.messageID,
      };
      // gửi tin nhắn đến từng bạn
      socketNotification.emit("sent message", {
        ...newMessage,
        phoneSender: newMessage.phoneSender.phone,
      });
      // dispatch(addMessageToChat({ chatID: chat.chatID, message: mes }));
    });
    // reset lại danh sách đã chọn
    setSelectedChat([]);
    onClose();
  };

  // so sánh để tìm người mình nhắn tin
  const infoUser = chatItem?.chatItem.member.find(
    (item) => item.phone !== currentUser?.phone
  );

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
              {/* {listChat.map((chat, i) => (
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
                    {chat.chatItem.typeChat === "group"
                      ? chat.chatItem.nameChat
                      : infoUser?.name}
                  </div>
                </label>
              ))} */}
              {listChat.map((chat, i) => {
                // Tính toán infoUser cho từng chat
                const infoUser = chat.chatItem.member.find(
                  (item) => item.phone !== currentUser?.phone
                );

                return (
                  <label key={i} className={cx("friend-item")}>
                    <input
                      type="checkbox"
                      checked={selectedChat.some(
                        (c) => c.chatID === chat.chatItem.chatID
                      )}
                      onChange={() => handleSelectFriend(chat.chatItem)}
                    />
                    <UserAvatar
                      imgUrl={
                        chat.chatItem.typeChat === "group"
                          ? chat.chatItem.avatar + ""
                          : infoUser?.avatar + ""
                      }
                      size={40}
                    />
                    <div className={cx("friend-name")}>
                      {chat.chatItem.typeChat === "group"
                        ? chat.chatItem.nameChat
                        : infoUser?.name}
                    </div>
                  </label>
                );
              })}
            </div>

            {selectedChat.length > 0 && (
              <div className={cx("select-friend-list")}>
                <h3>Đã chọn</h3>

                {selectedChat.map((chat, index) => {
                  // Tính toán infoUser cho từng chat
                  const infoUser = chat.member.find(
                    (item) => item.phone !== currentUser?.phone
                  );
                  return (
                    <div className={cx("select-friend-item")} key={index}>
                      <div className={cx("select-friend-item-content")}>
                        <UserAvatar
                          imgUrl={
                            chat.typeChat === "group"
                              ? chat.avatar + ""
                              : infoUser?.avatar + ""
                          }
                          size={20}
                        />
                        <span className={cx("member-name")}>
                          {chat.typeChat === "group"
                            ? chat.nameChat
                            : infoUser?.name}
                        </span>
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
                  );
                })}
              </div>
            )}
          </div>

          <div className={cx("mes-send-container")}>
            <div className={cx("mes-preview-container")}>
              {mes.type === "file" ? (
                <div>
                  <IconWrapper
                    icon={BiSolidFileDoc}
                    size={50}
                    color={"#23B4E5"}
                  />
                </div>
              ) : mes.type === "image" ? (
                <img src={mes.content} alt="preview" width={40} height={40} />
              ) : (
                <></>
              )}
              <div className={cx("mes-preview")}>
                <span>
                  Chia sẻ{" "}
                  {mes.type === "file"
                    ? "file"
                    : mes.type === "image"
                    ? "hình ảnh"
                    : "tin nhắn"}
                </span>
                {mes.type === "image" ? (
                  <></>
                ) : (
                  <p className={cx("mes-content")}>{mes.content}</p>
                )}
              </div>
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
          <button className={cx("create-btn")} onClick={handleShare}>
            Chia sẻ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareMessage;
