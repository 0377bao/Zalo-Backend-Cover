import { RootState } from "app/store";
import { useDispatch, useSelector } from "react-redux";
import classNames from "classnames/bind";
import styles from "./RightContact.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineUserAdd,
  IoIosSearch,
  PiUserList,
} from "../../components/icons/icons";
import axiosInstance from "config/api";
import { use, useEffect, useState } from "react";
import { UserProp } from "data/data";
import { formatDateToDDMMYYYY } from "utils";
import InfoAccount from "components/Profile/InfoAccount";
import { socketNotification } from "config/socketNotification";
import {
  setListFriend,
  setListFriendRequestSent,
} from "features/contact/contactListSlice";
import {
  setNotification,
  setNotificationCancel,
} from "features/notification/notificationSlice";
import { useSocketRegister } from "hook/useSocket";

const cx = classNames.bind(styles);

export type FriendRequest = {
  receiver?: UserProp;
  sender?: UserProp;
  message?: string;
  dateSend?: string;
  requestId?: number;
};

function RightContact() {
  const dispatch = useDispatch();
  const selectedTab = useSelector(
    (state: RootState) => state.contactTab.selectedTab
  );
  const user = useSelector((state: RootState) => state.user);

  const [friendList, setFriendList] = useState<UserProp[]>([]);
  const [friendRequest, setFriendRequest] = useState<FriendRequest[]>([]);
  const [friendRequestSent, setFriendRequestSent] = useState<FriendRequest[]>(
    []
  );
  const [openInforAccount, setOpenInforAccount] = useState(false);

  const notificationRequest = useSelector(
    (state: RootState) => state.notification.isNotificationRequest
  );
  const notificationAccept = useSelector(
    (state: RootState) => state.notification.isNotificationAccept
  );
  const notificationRequestSent = useSelector(
    (state: RootState) => state.notification.isNotificationRequestSent
  );
  const notificationRequestCancel = useSelector(
    (state: RootState) => state.notification.isNotificationCancel
  );
  const [phoneAccount, setPhoneAccount] = useState<string>("");

  // gọi api lấy danh sách bạn bè
  const getFriends = async (userId: number | undefined) => {
    if (!userId) return; // Kiểm tra nếu userId không tồn tại
    try {
      const response = await axiosInstance.get(
        `/user-service/api/friend/getFriends/${userId}`
      );
      console.log("Danh sách bạn bè:", response.data);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy danh sách bạn bè:", error);
      throw error;
    }
  };

  useEffect(() => {
    if (user?.userID) {
      getFriends(user.userID)
        .then((data) => {
          setFriendList(data.friends);
          dispatch(setListFriend(data.friends));
        })
        .catch((error) => {
          console.error("Error fetching friends:", error);
        });
    }
  }, [notificationAccept]);

  // lấy danh sách lời mời kết bạn đã nhận
  const getFriendRequest = async (userId: number | undefined) => {
    if (!userId) return; // Kiểm tra nếu userId không tồn tại
    try {
      const response = await axiosInstance.get(
        `/user-service/api/friend/getAllRequest/${userId}`
      );
      console.log("Danh sách lời mời kết bạn:", response.data);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy danh sách lời mời kết bạn:", error);
      throw error;
    }
  };

  useEffect(() => {
    if (user?.userID) {
      getFriendRequest(user.userID)
        .then((data) => {
          setFriendRequest(data.listRequest);
        })
        .catch((error) => {
          console.error("Error fetching friend requests:", error);
        });
    }
  }, [notificationRequest]);

  // xử lý khi nhấn nút đồng ý lời mời kết bạn
  const handleAcceptFriendRequest = async (
    requestId: number | undefined,
    senderId: number | undefined
  ) => {
    dispatch(setNotification(false));
    try {
      const response = await axiosInstance.post(
        `/user-service/api/friend/acceptFriend/${user?.userID}`,
        { requestId: requestId }
      );
      console.log("Đã chấp nhận lời mời kết bạn:", response.data);
      if (user?.userID && requestId) {
        socketNotification.emit("accept friend request", {
          senderID: senderId,
          receiverID: user?.userID,
        });
        console.log("register socketNotification", user?.userID);
        socketNotification.emit("register", user?.userID);
      }
      // Cập nhật lại danh sách bạn bè và lời mời kết bạn sau khi chấp nhận
      getFriends(user?.userID).then((data) => {
        setFriendList(data.friends);
      });
      getFriendRequest(user?.userID).then((data) => {
        setFriendRequest(data.listRequest);
      });
    } catch (error) {
      console.error("Lỗi khi chấp nhận lời mời kết bạn:", error);
    }
  };

  // xử lý khi nhấn nút từ chối lời mời kết bạn
  const handleDeclineFriendRequest = async (
    requestId: number | undefined,
    senderId: number | undefined
  ) => {
    dispatch(setNotification(false));
    try {
      const response = await axiosInstance.post(
        `/user-service/api/friend/declineFriend/${user?.userID}`,
        { requestId: requestId }
      );
      console.log("Đã từ chối lời mời kết bạn:", response.data);
      // Gửi thông báo từ chối lời mời kết bạn qua socket
      if (user?.userID && requestId) {
        socketNotification.emit("declined friend request", {
          senderID: senderId,
          receiverID: user?.userID,
        });
      }
      // Cập nhật lại danh sách lời mời kết bạn sau khi từ chối
      getFriendRequest(user?.userID).then((data) => {
        setFriendRequest(data.listRequest);
      });
    } catch (error) {
      console.error("Lỗi khi từ chối lời mời kết bạn:", error);
    }
  };

  // lấy danh sách lời mời đã gửi
  const getFriendRequestSent = async (userId: number | undefined) => {
    try {
      const response = await axiosInstance.get(
        `/user-service/api/friend/getAllRequestSent/${userId}`
      );
      console.log("Danh sách lời mời đã gửi:", response.data);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy danh sách lời mời đã gửi:", error);
      throw error;
    }
  };

  useEffect(() => {
    if (user?.userID) {
      getFriendRequestSent(user.userID)
        .then((data) => {
          setFriendRequestSent(data.listRequest);
          dispatch(setListFriendRequestSent(data.listRequest));
        })
        .catch((error) => {
          console.error("Error fetching friend requests:", error);
        });
    }
  }, [notificationRequestSent, notificationAccept]);

  // xử lý thu hồi lời mời kết bạn
  const handleWithdrawFriendRequest = async (
    requestId: number | undefined,
    senderId: number | undefined,
    receiverId: number | undefined
  ) => {
    try {
      const response = await axiosInstance.post(
        `/user-service/api/friend/cancleFriend/${user?.userID}`,
        { requestId: requestId }
      );
      console.log("Đã thu hồi lời mời kết bạn:", response.data);
      // Gửi thông báo thu hồi lời mời kết bạn qua socket
      if (user?.userID && requestId) {
        socketNotification.emit("cancel friend request", {
          senderID: senderId,
          receiverID: receiverId,
        });
      }
      dispatch(setNotificationCancel(!notificationRequestCancel));
      // Cập nhật lại danh sách lời mời đã gửi sau khi thu hồi
      getFriendRequestSent(user?.userID).then((data) => {
        setFriendRequestSent(data.listRequest);
      });
    } catch (error) {
      console.error("Lỗi khi thu hồi lời mời kết bạn:", error);
    }
  };

  return (
    <div className={cx("right-contact-container")}>
      {/* header */}
      <div className={cx("header")}>
        {selectedTab === "friend-list" && (
          <div className={cx("contact-item")}>
            <IconWrapper icon={PiUserList} color="#000" />
            <p className={cx("title")}>Danh sách bạn bè</p>
          </div>
        )}
        {selectedTab === "friend-request" && (
          <div className={cx("contact-item")}>
            <IconWrapper icon={AiOutlineUserAdd} color="#000" />
            <p className={cx("title")}>Lời mời kết bạn</p>
          </div>
        )}
      </div>

      {/* content */}
      <div className={cx("content")}>
        {/* danh sách bạn bè */}
        {selectedTab === "friend-list" && (
          <div className={cx("friend-list-container")}>
            <h4>Bạn bè ({friendList.length})</h4>

            <div className={cx("friend-list")}>
              <div className={cx("friend-search")}>
                <IconWrapper icon={IoIosSearch} color="#000" />
                <input
                  type="text"
                  placeholder="Tìm kiếm bạn bè"
                  className={cx("search-input")}
                />
              </div>

              {friendList && friendList.length > 0 ? (
                friendList.map((friend) => (
                  <div className={cx("friend-item")} key={friend.userID}>
                    <div className={cx("info")}>
                      <UserAvatar imgUrl={friend.avatar} />
                      <p className={cx("name")}>{friend.name}</p>
                    </div>
                    <div className={cx("function-btn")}>
                      <span>⋯</span>
                    </div>
                  </div>
                ))
              ) : (
                <div></div>
              )}
            </div>
          </div>
        )}

        {/* lời mời kết bạn */}
        {selectedTab === "friend-request" && (
          <div className={cx("friend-request-container")}>
            <h4>Lời mời đã nhận ({friendRequest.length})</h4>

            <div className={cx("friend-request-list")}>
              {friendRequest && friendRequest.length > 0 ? (
                friendRequest.map((request, index) => (
                  <div className={cx("friend-request-item")} key={index}>
                    <div
                      className={cx("header-item")}
                      onClick={() => {
                        setOpenInforAccount(true);
                        setPhoneAccount(
                          request.sender?.phone ? request.sender.phone : ""
                        );
                      }}
                    >
                      <UserAvatar
                        imgUrl={
                          request.sender?.avatar ? request.sender.avatar : ""
                        }
                      />
                      <div className={cx("info")}>
                        <p className={cx("name")}>{request.sender?.name}</p>
                        <p className={cx("time")}>
                          {request.dateSend &&
                            formatDateToDDMMYYYY(request.dateSend)}{" "}
                          - Từ cửa sổ trò chuyện
                        </p>
                      </div>
                      <div className={cx("icon")}></div>
                    </div>

                    <div className={cx("message")}>
                      <p>Xin chào! Kết bạn với mình nhé!</p>
                    </div>

                    <div className={cx("actions")}>
                      <button
                        className={cx("decline-button")}
                        onClick={() => {
                          handleDeclineFriendRequest(
                            request.requestId,
                            request.sender?.userID
                          );
                        }}
                      >
                        Từ chối
                      </button>
                      <button
                        className={cx("accept-button")}
                        onClick={() => {
                          handleAcceptFriendRequest(
                            request.requestId,
                            request.sender?.userID
                          );
                        }}
                      >
                        Đồng ý
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div></div>
              )}
            </div>

            <h4>Lời mời đã gửi</h4>

            <div className={cx("friend-request-list")}>
              {friendRequestSent && friendRequestSent.length > 0 ? (
                friendRequestSent.map((request, index) => (
                  <div className={cx("friend-request-item")} key={index}>
                    <div className={cx("header-item")}>
                      <UserAvatar
                        imgUrl={
                          request.receiver?.avatar
                            ? request.receiver.avatar
                            : ""
                        }
                      />
                      <div className={cx("info")}>
                        <p className={cx("name")}>{request.receiver?.name}</p>
                        <p className={cx("time")}>Bạn đã gửi lời mời</p>
                      </div>
                    </div>

                    <div className={cx("actions")}>
                      <button
                        className={cx("decline-button")}
                        onClick={() => {
                          handleWithdrawFriendRequest(
                            request.requestId,
                            user?.userID,
                            request.receiver?.userID
                          );
                        }}
                      >
                        Thu hồi lời mời
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div></div>
              )}
            </div>
          </div>
        )}

        {/* thông tin tài khoản */}
        {openInforAccount && (
          <InfoAccount
            isOpen={openInforAccount}
            onClose={() => {
              setOpenInforAccount(false);
            }}
            phoneNumber={phoneAccount}
          />
        )}
      </div>
    </div>
  );
}

export default RightContact;
