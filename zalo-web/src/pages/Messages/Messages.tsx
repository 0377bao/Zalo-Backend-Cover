import classNames from "classnames/bind";
import styles from "./Messages.module.scss";
import SearchBar from "components/SearchBar/SearchBar";
import IconWrapper from "components/icons/IconWrapper";
import CartMessage from "components/CartMessage/CartMessage";
import { useDispatch, useSelector } from "react-redux";
import {
  ChatItemCard,
  setActiveTab,
  setMessages,
} from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";
import { useEffect, useRef, useState } from "react";
import axiosInstance from "config/api";
import { ChatItem } from "data/data";
import { socketNotification } from "config/socketNotification";
import { setNotificationAccept } from "features/notification/notificationSlice";

const cx = classNames.bind(styles);

function Messages() {
  const dispatch = useDispatch();
  const [newMesId, setNewMesId] = useState("");
  const handleTabChange = (tab: "all" | "unread") => {
    dispatch(setActiveTab(tab));
  };
  const [notification, setNotification] = useState(false);
  const { listChat, activeTab } = useSelector(
    (state: RootState) => state.cartMessage
  );
  const notificationAccept = useSelector(
    (state: RootState) => state.notification.isNotificationAccept
  );
  const isSearchFocused = useSelector(
    (state: RootState) => state.cartMessage.isSearchFocused
  );
  const pinChat = useSelector((state: RootState) => state.cartMessage.isPin);
  const [isOpenLabel, setIsOpenLabel] = useState(false);
  const labelRef = useRef<HTMLDivElement>(null);
  const [isLabelChecked, setIsLabelChecked] = useState(false);

  const toggleLabel = () => {
    setIsOpenLabel((prev) => !prev);
  };
  const user = useSelector((state: RootState) => state.user);

  const seletectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        labelRef.current &&
        !labelRef.current.contains(event.target as Node)
      ) {
        setIsOpenLabel(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  socketNotification.on("There's an incoming message", (newMessage) => {
    setNotification(!notification);
    setNewMesId(newMessage.messageID);
  });
  socketNotification.on(`Your friend request is accepted`, (data: any) => {
    console.log("Lời mời kết bạn của bạn đã được chấp nhận");
    dispatch(setNotificationAccept(!notificationAccept));
    socketNotification.emit("register", user?.userID);
  });

  // lấy danh sách chat từ api
  useEffect(() => {
    console.log("Fetching chat list...");
    const fetchListChat = async () => {
      const response = await axiosInstance.get(
        `/chat-service/api/chat/get-group-chat/${user?.phone}`
      );

      console.log("Response from chat API:", response.data);

      const data: ChatItem[] = response.data.listChat;
      if (!data) return;

      const updatedListChat: ChatItemCard[] = data.map((chat) => {
        const filteredMes = chat.listMessage.filter(
          (mes) => !mes.phoneMemberDelete?.includes(user?.phone + "")
        );
        const filteredChat = {
          ...chat,
          listMessage: filteredMes, // gán lại danh sách tin nhắn đã lọc
        };
        return {
          chatItem: filteredChat,
          count: chat.chatID === seletectedMessageId ? 0 : calculateCount(chat), // số tin nhắn chưa đọc
        };
      });
      updatedListChat.sort((a, b) => {
        return (
          new Date(b.chatItem.listMessage.at(0)?.time + "").getTime() -
          new Date(a.chatItem.listMessage.at(0)?.time + "").getTime()
        );
      });
      dispatch(setMessages(updatedListChat));
    };

    // dispatch(setCountisZero(seletectedMessageId!));
    fetchListChat();
  }, [notification, notificationAccept, pinChat]);
  // lay count tin nhan chua doc
  function calculateCount(chat: ChatItem) {
    let count = 0;
    chat.listMessage.forEach((message) => {
      if (
        new Date(message.time).getTime() > new Date(chat.timeLastRead).getTime()
      ) {
        count++;
      }
    });
    return count;
  }

  return (
    <div className={cx("messages-container")}>
      <SearchBar />
      {!isSearchFocused ? (
        <>
          <div>
            <div className={cx("tabs-main")}>
              <div className={cx("tab-main-left")}>
                <button
                  className={cx("tab-button", { active: activeTab === "all" })}
                  onClick={() => handleTabChange("all")}
                >
                  Tất cả
                </button>
                <button
                  className={cx("tab-button", {
                    active: activeTab === "unread",
                  })}
                  onClick={() => handleTabChange("unread")}
                >
                  Chưa đọc
                </button>
              </div>

              {/* <div className={cx("tab-main-right")}>
                <div
                  className={cx("labels", { "labels-active": isOpenLabel })}
                  onClick={toggleLabel}
                >
                  <span>Labels</span>
                  <IconWrapper
                    icon={IoIosArrowDown}
                    size={18}
                    color={isOpenLabel ? "#005ae0" : "#000"}
                  />
                </div>

                {isOpenLabel && (
                  <div ref={labelRef} className={cx("dropdown-lable")}>
                    <div className={cx("dropdown-title")}>By label</div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper icon={MdLabel} size={20} color="#FAC000" />
                      <span>Học tập</span>
                    </div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper icon={MdLabel} size={20} color="#D91B1B" />
                      <span>Khách hàng</span>
                    </div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper icon={MdLabel} size={20} color="#4BC377" />
                      <span>Gia đình</span>
                    </div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper
                        icon={TbUserQuestion}
                        size={20}
                        color="#000"
                      />
                      <span>Message from stranger</span>
                    </div>
                    <div className={cx("dropdown-divider")} />
                    <div className={cx("dropdown-item")}>Manage label</div>
                  </div>
                )}

                <div className={cx("more")}>
                  <IconWrapper
                    icon={HiMiniEllipsisHorizontal}
                    size={18}
                    color="#000"
                  />
                </div>
              </div> */}
            </div>
          </div>

          <div className={cx("messages-content")}>
            <CartMessage />
          </div>
        </>
      ) : null}
    </div>
  );
}

export default Messages;
