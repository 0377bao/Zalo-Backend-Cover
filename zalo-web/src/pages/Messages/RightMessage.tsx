import React, { useEffect } from "react";
import classNames from "classnames/bind";
import styles from "./RightMessage.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineFontColors,
  AiOutlineUsergroupAdd,
  BsCameraVideo,
  FaRegAddressCard,
  GoSmiley,
  HiMiniEllipsisHorizontal,
  IoImageOutline,
  IoIosSearch,
  IoIosThumbsUp,
  LuSticker,
  MdOutlineQuickreply,
  SlPaperClip,
  TbLayoutSidebarRightFilled,
} from "components/icons/icons";
import Conversation from "./Conversation";
import Onboard from "./Onboard";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { CartMessageItemProps, DataNotFriend, UserProp } from "data/data";
import axiosInstance from "config/api";
import { socketNotification } from "config/socketNotification";
import {
  setNotificationRequest,
  setNotificationRequestSent,
} from "features/notification/notificationSlice";

const cx = classNames.bind(styles);

function RightMessage() {
  const dispatch = useDispatch();
  const [isConversationVisible, setIsConversationVisible] =
    React.useState(true);
  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );

  const listChat = useSelector(
    (state: RootState) => state.cartMessage.listChat
  );
  const chatItem = listChat.find(
    (chatItem) => chatItem.chatItem.chatID === selectedMessageId
  );
  console.log("1" + chatItem);
  let [dataNotFriend, setDataNotFriend] = React.useState<UserProp>({
    avatar: "",
    name: "123",
    phone: "",
    userID: 0,
    dob: "",
  });
  const notificationRequestSent = useSelector(
    (state: RootState) => state.notification.isNotificationRequestSent
  );
  const handleClick = async () => {
    try {
      const res = await axiosInstance.get(
        `/user-service/api/user/getDetailUserByPhone/${selectedMessageId}`
      );
      const data = res.data;
      console.log("data", data);
      setDataNotFriend(data.data);
      console.log(dataNotFriend);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!chatItem) {
      handleClick();
    }
  }, [selectedMessageId]);
  console.log(dataNotFriend + "aaa");
  const handleConversationVisible: () => void = () => {
    setIsConversationVisible(!isConversationVisible);
  };

  const handleRequestFriend = async () => {
    console.log("Gửi yêu cầu kết bạn");
    // Gửi yêu cầu kết bạn đến server hoặc thực hiện hành động khác ở đây
    if (!currentUser || !dataNotFriend.userID) return;

    console.log("📩 Gửi yêu cầu kết bạn đến:", dataNotFriend.userID);

    socketNotification.emit("send friend request", {
      senderID: currentUser.userID,
      receiverID: dataNotFriend.userID,
    });
    const res = await axiosInstance
      .post(`/user-service/api/friend/requestFriend/${currentUser.userID}`, {
        receiverID: dataNotFriend.userID,
      })
      .catch((err) => {
        console.error("Lỗi khi gửi yêu cầu kết bạn:", err);
      });
    // cap nhap redux
    dispatch(setNotificationRequestSent(!notificationRequestSent));
    // Optional: Thông báo UI
    alert(`Đã gửi lời mời kết bạn đến ${dataNotFriend.name}`);
  };
  return (
    <div className={cx("wrapper")}>
      <div
        className={cx("chat-message-container", {
          isConversationVisible: !isConversationVisible,
        })}
      >
        <div className={cx("header")}>
          <div className={cx("infor")}>
            <UserAvatar
              imgUrl={
                chatItem
                  ? chatItem.chatItem.avatar + ""
                  : dataNotFriend.avatar + ""
              }
            />
            <div className={cx("name-status")}>
              <p className={cx("name")}>
                {chatItem ? chatItem.chatItem.nameChat : dataNotFriend?.name}
              </p>
              {chatItem ? (
                // can xu ly thoi gian
                <p className={cx("status")}>
                  Last seen {chatItem.chatItem.listMessage.at(0)?.time} ago
                </p>
              ) : (
                <p></p>
              )}
            </div>
          </div>
          <div className={cx("function")}>
            <div className={cx("icon")}>
              <IconWrapper
                icon={AiOutlineUsergroupAdd}
                size={20}
                color="#000"
              />
            </div>
            <div className={cx("icon")}>
              <IconWrapper icon={BsCameraVideo} size={20} color="#000" />
            </div>
            <div className={cx("icon")}>
              <IconWrapper icon={IoIosSearch} size={20} color="#000" />
            </div>
            <div
              className={cx("icon", {
                isConversationVisible: isConversationVisible ? "active" : "",
              })}
              onClick={handleConversationVisible}
            >
              <IconWrapper
                icon={TbLayoutSidebarRightFilled}
                size={20}
                color={isConversationVisible ? "#005AE0" : "#000"}
              />
            </div>
          </div>
        </div>

        {!chatItem && (
          <div className={cx("not-friend")}>
            <p>Gửi yêu cầu tới người này</p>
            <button onClick={handleRequestFriend}>Gửi kết bạn</button>
          </div>
        )}

        <div className={cx("message-view")}></div>

        <div className={cx("chat-container")}>
          <div className={cx("chat-bar")}>
            <div className={cx("icons")}>
              <div className={cx("icon")}>
                <IconWrapper icon={LuSticker} size={20} color="#000" />
              </div>

              {/* image */}
              <label htmlFor="file-input">
                <div className={cx("icon")}>
                  <IconWrapper icon={IoImageOutline} size={20} color="#000" />
                  <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                  />
                </div>
              </label>

              {/* file */}
              <div className={cx("icon")}>
                <IconWrapper icon={SlPaperClip} size={20} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper icon={FaRegAddressCard} size={20} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper
                  icon={AiOutlineFontColors}
                  size={20}
                  color="#000"
                />
              </div>
              <div className={cx("icon")}>
                <IconWrapper
                  icon={MdOutlineQuickreply}
                  size={20}
                  color="#000"
                />
              </div>
              <div className={cx("icon")}>
                <IconWrapper
                  icon={HiMiniEllipsisHorizontal}
                  size={20}
                  color="#000"
                />
              </div>
            </div>
          </div>

          <div className={cx("chat-input")}>
            <textarea
              placeholder="Type a message"
              className={cx("textarea")}
              onInput={(event) => {
                const target = event.currentTarget as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = `${target.scrollHeight}px`;
              }}
            />
            <div className={cx("icons")}>
              <div className={cx("icon")}>
                <IconWrapper icon={GoSmiley} size={22} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper icon={IoIosThumbsUp} size={24} color="#F8A229" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {isConversationVisible && !dataNotFriend ? (
        <Conversation messageId={chatItem?.chatItem.chatID} />
      ) : (
        <Conversation dataNotFriend={dataNotFriend} />
      )}
    </div>
  );
}

export default RightMessage;
