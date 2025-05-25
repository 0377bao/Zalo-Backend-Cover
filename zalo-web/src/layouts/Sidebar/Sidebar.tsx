import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import classNames from "classnames/bind";
import { Tooltip } from "react-tooltip";
import styles from "./Sidebar.module.scss";
import { Link, useNavigate } from "react-router-dom";
import UserAvatarWithMenu from "components/UserAvatar/UserAvatarWithMenu";
import { persistor, RootState } from "app/store";
import IconWrapper from "../../components/icons/IconWrapper";
import {
  ChatItem,
  menuBottom,
  menuTop,
  submenuSettingItems,
  UserProp,
} from "data/data";
import {
  IoSettingsOutline,
  MdKeyboardArrowRight,
} from "../../components/icons/icons";
import { clearUser, setUser } from "features/user/userSlice";
import axiosInstance from "config/api";
import { useSocketRegister } from "hook/useSocket";
import { socketNotification } from "config/socketNotification";
import {
  setCheckUserCurrent,
  setNotification,
  setNotificationAccept,
  setNotificationCancel,
  setNotificationRequest,
} from "features/notification/notificationSlice";
import {
  addChat,
  addMenberToApprovalMenber,
  addMessageToChat,
  removeChat,
  selectMessage,
  setChangeInfoGroup,
  setMessages,
} from "features/cartMessage/cartMessageSlice";
import { endCall, setIncomingCall } from "features/callVideo/callVideoSlice";
import IncomingCallModal from "components/callVideo/IncomingCallModal";

const cx = classNames.bind(styles);

function Sidebar() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user) as UserProp;
  const navigate = useNavigate();
  const accessToken: any = localStorage.getItem("accessToken");

  const [activeTop, setActiveTop] = useState<number>(1);
  const [activeBottom, setActiveBottom] = useState<number | null>(1);

  const [isSettingOpen, setIsSettingOpen] = useState<boolean>(false);
  const menuSettingRef = useRef<HTMLDivElement>(null);

  const [openSubmenu, setOpenSubmenu] = useState<number | null>(null);
  const [isNotification, setIsNotification] = useState(false);
  const listChat = useSelector(
    (state: RootState) => state.cartMessage.listChat
  );
  const [checkUser, setCheckUser] = useState(true); // user đang login
  let messageCount = 0;
  const isComingCall = useSelector(
    (state: RootState) => state.callVideo.incomingCall
  );
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pc = useRef<RTCPeerConnection | null>(null);

  socketNotification.on("There's an incoming message", (newMessage) => {
    if (newMessage.phoneSender.phone !== user?.phone) {
      setCheckUser(false); // user đang login
      dispatch(setCheckUserCurrent(false)); // user không phải là người gửi tin nhắn
    }
    console.log("Có tin nhắn mới từ:", newMessage);
  });

  const notificationRequest = useSelector(
    (state: RootState) => state.notification.isNotificationRequest
  );
  const notificationAccept = useSelector(
    (state: RootState) => state.notification.isNotificationAccept
  );
  const notification = useSelector(
    (state: RootState) => state.notification.isNotification
  );

  // fetch lại dữ liệu khi mobile thay đổi thông tin
  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (accessToken && user?.userID) {
          const res = await axiosInstance.get(
            `/user-service/api/user/getDetailUser/${user.userID}`
          );

          if (res.status === 200 && res.data.status === "OK") {
            dispatch(setUser(res.data.data)); // cập nhật Redux
          }
        }
      } catch (error) {
        console.error("Lỗi khi đồng bộ user:", error);
      }
    };

    fetchUser();
  }, []);

  // xử lý active menu
  const handleActive = (id: number, isBottomMenu: boolean = false) => {
    if (id === 7) {
      setIsSettingOpen((prev) => !prev);
      setActiveBottom((prev) => (prev === 7 ? null : 7));
      return;
    }

    if (isBottomMenu) {
      setActiveBottom(id);
    } else {
      setActiveTop(id);
      setActiveBottom(null);
    }

    setIsSettingOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuSettingRef.current &&
        !menuSettingRef.current.contains(e.target as Node)
      ) {
        setIsSettingOpen(false);
        setActiveBottom((prev) => (prev === 7 ? null : prev));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  socketNotification.on(`friend request received`, (data: any) => {
    console.log("Nhận được lời mời kết bạn từ:", data.sender.userID);
    setIsNotification(true); // de lam cham do
    dispatch(setNotification(true)); // cap nhap redux notification
    // capaj nhap redux notification
    dispatch(setNotificationRequest(!notificationRequest));
  });
  useEffect(() => {
    socketNotification.emit("register", user?.userID);
  }, [notification]);

  socketNotification.on(`Your friend request is declined`, (data: any) => {
    console.log("Lời mời kết bạn của bạn đã bị hủy");
    dispatch(setNotificationAccept(!notificationAccept));
  });

  socketNotification.on(`Your friend request is accepted`, (data: any) => {
    console.log("Lời mời kết bạn của bạn đã được chấp nhận");
    dispatch(setNotificationAccept(!notificationAccept));
    socketNotification.emit("register", user?.userID);
  });

  socketNotification.on(`Your friend request is declined`, (data: any) => {
    console.log("Lời mời kết bạn đã nhận bị thu hồi bởi");
    dispatch(setNotification(false));
    dispatch(setNotificationRequest(!notificationRequest));
  });
  socketNotification.on("you have been added to the group chat", (data) => {
    console.log("Bạn đã được thêm vào nhóm chat:", data.chat);
    let newChatGr: ChatItem = {
      ...data.chat,
      isHidden: false,
      listMessage: data.chat.listMessage ? data.chat.listMessage : [],
      isPin: false,
      timeJoinChat: new Date().toISOString(),
      timeLastRead: new Date().toISOString(),
      phone: user?.phone,
      listMessagePin: [],
    };

    socketNotification.emit("register", user?.userID);
    dispatch(addChat(newChatGr)); // thêm nhóm chat vào redux
  });
  socketNotification.on(
    "you have been approved into the chat group",
    (data) => {
      console.log("Bạn đã được thêm vào nhóm chat:", data.chat);
      let newChatGr: ChatItem = {
        ...data.chat,
        isHidden: false,
        listMessage: data.chat.listMessage ? data.chat.listMessage : [],
        isPin: false,
        timeJoinChat: new Date().toISOString(),
        timeLastRead: new Date().toISOString(),
        phone: user?.phone,
        listMessagePin: [],
      };

      socketNotification.emit("register", user?.userID);
      dispatch(addChat(newChatGr)); // thêm nhóm chat vào redux
    }
  );

  socketNotification.on("you have joined the group", ({ chat }) => {
    console.log("Bạn đã được thêm vào nhóm:", chat.nameChat);
    console.log("Thông tin nhóm:", chat);
    let newChatGr: ChatItem = {
      ...chat,
      listMessage: [],
      isHidden: false,
      isPin: false,
      timeJoinChat: new Date().toISOString(),
      timeLastRead: new Date().toISOString(),
      phone: user?.phone,
      listMessagePin: [],
    };

    socketNotification.emit("register", user?.userID);
    dispatch(addChat(newChatGr)); // thêm nhóm chat vào redux
  });

  socketNotification.on("name chat has been updated", ({ chatID, chat }) => {
    dispatch(
      setChangeInfoGroup({
        chatID: chatID,
        nameChat: chat.nameChat,
      })
    );
  });

  socketNotification.on("avatar has been updated", ({ chatID, chat }) => {
    dispatch(
      setChangeInfoGroup({
        chatID: chatID,
        avatar: chat.avatar,
      })
    );
  });
  // thong bao nhom chat bi xoa
  socketNotification.on("chat has been deleted", ({ chat }) => {
    console.log("Nhóm chat đã bị xóa:", chat);
    dispatch(removeChat(chat.chatID)); // xóa nhóm chat khỏi redux
  });
  // thông báo bị xóa khỏi nhóm chat
  socketNotification.on("you have been removed from the group", ({ chat }) => {
    console.log("Bạn đã bị xóa khỏi nhóm chat:", chat);
    dispatch(removeChat(chat.chatID)); // xóa nhóm chat khỏi redux
    socketNotification.emit("leave room", {
      chatID: chat.chatID,
    });
    dispatch(selectMessage(null));
  });
  // thông báo có người cần duyệt
  socketNotification.on(
    "There are member waiting to be approval",
    ({ chat, userAdd }) => {
      console.log("Có người cần duyệt:", chat, userAdd);
      dispatch(
        addMenberToApprovalMenber({
          phoneMemberApproval: {
            phone: userAdd.phone,
            userID: userAdd.userID,
            avatar: userAdd.avatar,
            name: userAdd.name,
          },
          chatID: chat.chatID,
        })
      );
    }
  );
  // thông báo có cuộc gọi video
  //  Listen các sự kiện
  socketNotification.on("offer", ({ offer, from, fromUser }) => {
    console.log("Có cuộc gọi đến từ", fromUser);
    // Lưu thông tin cuộc gọi vào Redux/Context
    dispatch(
      setIncomingCall({
        offer: offer,
        fromSocketId: from,
        fromUser: fromUser,
      })
    );
  });

  socketNotification.on("answer", ({ answer, fromUser }) => {
    // xử lý answer
  });

  socketNotification.on("ice-candidate", ({ candidate, fromUser }) => {
    // xử lý candidate
  });

  socketNotification.on("user-left", ({ userLeft }) => {
    // reset cuộc gọi
    console.log("Người dùng đã rời khỏi cuộc gọi:", userLeft);
    dispatch(endCall());
  });

  return (
    <div className={cx("sidebar")}>
      <div className={cx("sidebarTop")}>
        <UserAvatarWithMenu imgUrl={user?.avatar} />

        <ul className={cx("menu")}>
          {menuTop.map((item) => (
            <li
              key={item.id}
              className={cx("menuItem", {
                active: activeTop === item.id ? "active" : "",
              })}
              onClick={() => handleActive(item.id)}
            >
              <Link to={item.to}>
                <div
                  data-tooltip-id={`tooltip-${item.id}`}
                  data-tooltip-content={item.text}
                  className={cx("iconWrapper")}
                >
                  <IconWrapper
                    icon={activeTop === item.id ? item.activeIcon : item.icon}
                    size={item.id === 0 ? 28 : 26}
                  />

                  {item.id === 1 &&
                    listChat.reduce((total, item) => total + item.count, 0) >
                      0 &&
                    checkUser == false && (
                      <span className={cx("badge")}>
                        {listChat.reduce(
                          (total, item) => total + item.count,
                          0
                        ) > 5
                          ? "5+"
                          : listChat.reduce(
                              (total, item) => total + item.count,
                              0
                            )}
                      </span>
                    )}

                  {item.id === 2 && notification && (
                    <span className={cx("badge")} style={{ color: "red" }}>
                      ●
                    </span>
                  )}
                </div>
                <Tooltip
                  id={`tooltip-${item.id}`}
                  place="right"
                  delayShow={300}
                  className={cx("tooltip")}
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className={cx("sidebarBottom")}>
        <ul className={cx("menu")}>
          {menuBottom.map((item) => {
            return (
              <li
                key={item.id}
                className={cx("menuItem", {
                  active: activeBottom === item.id ? "active" : "",
                })}
                onClick={() => handleActive(item.id, true)}
              >
                <div>
                  <div
                    data-tooltip-id={`tooltip-${item.id}`}
                    data-tooltip-content={item.text}
                  >
                    <IconWrapper
                      icon={
                        activeBottom === item.id ? item.activeIcon : item.icon
                      }
                    />
                  </div>
                  <Tooltip
                    id={`tooltip-${item.id}`}
                    place="right"
                    delayShow={300}
                    className={cx("tooltip")}
                  />

                  {item.id === 7 && isSettingOpen && (
                    <div
                      ref={menuSettingRef}
                      className={cx("dropdown-menu")}
                      // onClick={(e) => {
                      //    e.stopPropagation();
                      // }}
                    >
                      {/* <div className={cx("dropdown-item")}>
                        <div className={cx("dropdown-item-left")}>
                          <IconWrapper
                            icon={HiOutlineUser}
                            color={"#081b3a"}
                            size={20}
                          />
                          <span>Account information</span>
                        </div>
                      </div> */}
                      <div className={cx("dropdown-item")}>
                        <div className={cx("dropdown-item-left")}>
                          <IconWrapper
                            icon={IoSettingsOutline}
                            color={"#081b3a"}
                            size={20}
                          />
                          <span>Cài đặt</span>
                        </div>
                      </div>
                      <div className={cx("dropdown-divider")} />

                      {submenuSettingItems.map((item) => (
                        <div
                          key={item.id}
                          className={cx("dropdown-item")}
                          onMouseEnter={() => setOpenSubmenu(item.id)}
                          onMouseLeave={() => setOpenSubmenu(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenSubmenu(
                              openSubmenu === item.id ? null : item.id
                            );
                          }}
                        >
                          <div className={cx("dropdown-item-left")}>
                            <IconWrapper
                              icon={item.icon}
                              color={"#081b3a"}
                              size={20}
                            />
                            <span>{item.text}</span>
                          </div>
                          <IconWrapper
                            icon={MdKeyboardArrowRight}
                            color={"#081b3a"}
                            size={20}
                          />

                          {openSubmenu === item.id && (
                            <div
                              className={cx(
                                "submenu",
                                `submenu-${item.position}`
                              )}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {item.options.map((option, index) => (
                                <div key={index} className={cx("submenu-item")}>
                                  {option}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}

                      <div className={cx("dropdown-divider")} />
                      {/* <Link to={"/"}> */}
                      <div
                        className={cx("dropdown-item", "logout")}
                        onClick={() => {
                          localStorage.removeItem("accessToken");
                          dispatch(clearUser());
                          persistor.purge();
                          socketNotification.disconnect();
                          navigate("/");
                        }}
                      >
                        <span>Đăng xuất</span>
                      </div>
                      {/* </Link> */}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {isComingCall &&
      <div style={{position:'fixed',top:30,bottom:30,left:30,right:30,zIndex:100}}> <IncomingCallModal /></div>
      
       }
    </div>
  );
}

export default Sidebar;
