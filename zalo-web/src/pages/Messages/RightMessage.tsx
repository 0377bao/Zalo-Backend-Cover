import React, { useEffect, useState } from "react";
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
import { i } from "react-router/dist/development/route-data-aSUFWnQ6";

const cx = classNames.bind(styles);

function RightMessage() {
  const dispatch = useDispatch();
  const [isConversationVisible, setIsConversationVisible] = useState(true);
  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );

  const messages = useSelector(
    (state: RootState) => state.cartMessage.messages
  );
  const message = messages.find((msg) => msg.id === selectedMessageId);

  console.log("1" + message);
  // let [dataNotFriend, setDataNotFriend] = React.useState<UserProp>({
  //   avatar: "",
  //   name: "123",
  //   phone: "",
  //   userID: 0,
  //   dob: "",
  // });
  const [dataNotFriend, setDataNotFriend] = React.useState<UserProp>();

  const notificationRequestSent = useSelector(
    (state: RootState) => state.notification.isNotificationRequestSent
  );
  const listFriendRequestSent = useSelector(
    (state: RootState) => state.contactList.listFriendRequestSent
  );
  const listFriend = useSelector(
    (state: RootState) => state.contactList.listFriend
  );
  console.log("listFriendRequestSent", listFriendRequestSent);
  console.log("listFriend", listFriend);

  // xử lý khi nhấn vào người dùng chưa kết bạn
  const handleClick = async () => {
    try {
      const res = await axiosInstance.get(
        `/user-service/api/user/getDetailUserByPhone/${selectedMessageId}`
      );
      const data = res.data;
      console.log("data", data);
      setDataNotFriend(data.data);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {
    if (!message) {
      handleClick();
    }
  }, [selectedMessageId]);

  console.log("aaa", dataNotFriend);

  // nhấn nút gửi yêu cầu kết bạn
  const handleRequestFriend = async () => {
    console.log("Gửi yêu cầu kết bạn");
    // Gửi yêu cầu kết bạn đến server hoặc thực hiện hành động khác ở đây
    if (!currentUser || !dataNotFriend?.userID) return;

    console.log("📩 Gửi yêu cầu kết bạn đến:", dataNotFriend?.userID);

    socketNotification.emit("send friend request", {
      senderID: currentUser.userID,
      receiverID: dataNotFriend?.userID,
    });
    const res = await axiosInstance
      .post(`/user-service/api/friend/requestFriend/${currentUser.userID}`, {
        receiverID: dataNotFriend?.userID,
      })
      .catch((err) => {
        console.error("Lỗi khi gửi yêu cầu kết bạn:", err);
      });
    // cap nhap redux
    dispatch(setNotificationRequestSent(!notificationRequestSent));
    // Optional: Thông báo UI
    alert(`Đã gửi lời mời kết bạn đến ${dataNotFriend?.name}`);
  };

  // kiểm tra người dùng đã kết bạn hay chưa
  const isFriend = listFriend.some(
    (friend) => friend.userID === dataNotFriend?.userID
  );

  // kiểm tra người dùng đã gửi yêu cầu kết bạn hay chưa
  const isRequestSent = listFriendRequestSent.some(
    (request) => request.receiver?.userID === dataNotFriend?.userID
  );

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
              imgUrl={message ? message.imgUrl : dataNotFriend?.avatar + ""}
            />
            <div className={cx("name-status")}>
              <p className={cx("name")}>
                {message ? message.name : dataNotFriend?.name}
              </p>
              {message ? (
                <p className={cx("status")}>Last seen {message.time} ago</p>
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
              onClick={() => {
                setIsConversationVisible(!isConversationVisible);
              }}
            >
              <IconWrapper
                icon={TbLayoutSidebarRightFilled}
                size={20}
                color={isConversationVisible ? "#005AE0" : "#000"}
              />
            </div>
          </div>
        </div>

        {!message && !isFriend && !isRequestSent && (
          <div className={cx("not-friend")}>
            <p>Gửi yêu cầu tới người này</p>
            <button onClick={handleRequestFriend}>Gửi kết bạn</button>
          </div>
        )}
        {!message && isRequestSent && (
          <div className={cx("not-friend")}>
            <p>Đã gửi yêu cầu tới người này</p>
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

      {/* {isConversationVisible && !dataNotFriend ? (
        <Conversation messageId={message?.id} />
      ) : (
        <Conversation dataNotFriend={dataNotFriend} />
      )} */}

      {isConversationVisible && dataNotFriend && (
        <Conversation dataNotFriend={dataNotFriend} />
      )}
      {isConversationVisible && !dataNotFriend && (
        <Conversation messageId={message?.id} />
      )}
    </div>
  );
}

export default RightMessage;
