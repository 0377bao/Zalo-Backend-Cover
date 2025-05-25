import classNames from "classnames/bind";
import styles from "./Conversation.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlineUsergroupAdd,
  BiSolidFileDoc,
  BsPinAngle,
  FaRegBell,
  FiLogOut,
  GoLink,
  GrGroup,
  HiOutlineUsers,
  IoSettingsOutline,
  LuAlarmClock,
  MdOutlineReportProblem,
  SlArrowLeft,
  PiNote,
} from "components/icons/icons";
import {
  ChatItem,
  DataNotFriend,
  Member,
  sharedMedia,
  UserProp,
} from "data/data";
import CollapsibleSection from "components/CollapsibleSection/CollapsibleSection";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { getInitials } from "utils";
import { useEffect, useState } from "react";
import ChangeNameChat from "components/ChangeNameChat/ChangeNameChat";
import axiosInstance from "config/api";
import {
  changeLeader,
  changeType,
  ChatItemCard,
  selectMessage,
} from "features/cartMessage/cartMessageSlice";

import { socketNotification } from "config/socketNotification";
import PopupNotification from "components/Popup/PopupNotification";
import { removeChat } from "features/cartMessage/cartMessageSlice";
import RemoveMemberGroup from "components/RemoveMemberGroup/RemoveMemberGroup";
import TransferLeader from "components/TransferLeader/TransferLeader";

const cx = classNames.bind(styles);

type ConversationProps = {
  messageId?: string | null;
  dataNotFriend?: UserProp;
};

function Conversation({ messageId, dataNotFriend }: ConversationProps) {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user) as UserProp;
  const token = localStorage.getItem("accessToken") || null;
  const listChat = useSelector(
    (state: RootState) => state.cartMessage.listChat
  );
  const [chatItem, setChatItem] = useState<ChatItem | null>(null);
  const [showSettingGroup, setShowSettingGroup] = useState<boolean>(false);
  const [showModalChangeName, setShowModalChangeName] =
    useState<boolean>(false);
  const [showMemberGroup, setShowMemberGroup] = useState<boolean>(false);
  const [showTransferLeader, setShowTransferLeader] = useState<boolean>(false);
  const [showRemoveMemberGroup, setShowRemoveMemberGroup] =
    useState<boolean>(false);

  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  let message: ChatItemCard | undefined = undefined;

  // popup thông báo
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState<
    "success" | "error" | "info" | "confirm"
  >("info");

  if (messageId) {
    message = listChat.find(
      (chatItem) => chatItem.chatItem.chatID === messageId
    );
  }
  // so sánh để tìm người mình nhắn tin
  const infoUser = message?.chatItem.member.find(
    (item) => item.phone !== user?.phone
  );

  // kiểm tra xem có phải trưởng nhóm không
  const isLeader = message?.chatItem.phoneLeader === user?.phone;

  // hàm xử lý thay đổi phê duyệt thành viên mới
  const handleChangeApproval = (isChecked: boolean) => {
    // Gửi yêu cầu cập nhật chế độ phê duyệt thành viên mới đến server
    // axiosInstance.post("/update-approval", { isChecked });
    console.log("Chế độ phê duyệt thành viên mới:", isChecked);
    const response = async () => {
      const typeChat = isChecked ? "private" : "public";
      console.log("chatID", message?.chatItem.chatID);
      try {
        const res = await axiosInstance.post(
          `/chat-service/api/chat/update-type-chat/${currentUser.userID}`,
          {
            type: typeChat,
            chatID: message?.chatItem.chatID,
            phoneSender: currentUser.phone,
          }
        );
        dispatch(
          changeType({ type: typeChat, chatID: message?.chatItem.chatID + "" })
        );
        console.log("Response:", res.data);
      } catch (error) {
        console.error("Error:", error);
      }
    };
    response();
  };

  // hàm xử lý phê duyệt thành viên mới
  const handleApproval = (member: Member) => {
    console.log("Phê duyệt thành viên mới");
    socketNotification.emit("approval member to group chat", {
      phoneSender: currentUser.phone,
      chatID: message?.chatItem.chatID,
      phoneApproval: member.phone,
      userID: currentUser.userID,
      token: token,
    });
    socketNotification.on("add member fail", (data: any) => {
      console.log("Thêm thành viên thất bại", data);
    });
  };
  // // xu ly doi truong nhom
  // const handleChangeLeader = (phone: string) => {
  //   if (!message) return;
  //   console.log("Đổi trưởng nhóm thành:", phone);
  //   socketNotification.emit("switch permission leader", {
  //     phoneSender: currentUser.phone,
  //     chatID: message?.chatItem.chatID,
  //     userID: currentUser.userID,
  //     token: token,
  //     newPhoneLeader: nextLeader,
  //   });
  //   dispatch(
  //     changeLeader({
  //       chatID: message?.chatItem.chatID,
  //       memberLeader: nextLeader,
  //     })
  //   );
  // };

  // xử lý giải tán nhóm
  const handleDissolutionGroup = async () => {
    if (!message) return;
    try {
      socketNotification.emit("delete chat", {
        phoneSender: user.phone,
        chatID: message?.chatItem.chatID,
        userID: user.userID,
        token: token,
      });
      dispatch(selectMessage(null));
      dispatch(removeChat(message?.chatItem.chatID));
    } catch (error) {
      console.error("Error dissolving group:", error);
    }
  };

  // xử lý rời nhóm
  const handleLeaveGroup = async () => {
    if (!message) return;
    try {
      socketNotification.emit("leave the chat", {
        phoneSender: user.phone,
        chatID: message?.chatItem.chatID,
        userID: user.userID,
        token: localStorage.getItem("accessToken"),
      });

      console.log(2);

      dispatch(selectMessage(null));

      dispatch(removeChat(message?.chatItem.chatID));

      socketNotification.on("leave the chat fail", (errorData) => {
        console.error("Rời nhóm thất bại:", errorData);
        setPopupMessage("Rời nhóm thất bại");
        setPopupType("error");
        setIsPopupOpen(true);
      });
    } catch (error) {
      console.error("Error leaving group:", error);
    }
  };

  return (
    <div className={cx("conversation-container")}>
      {/* header */}
      <div className={cx("header")}>
        {message &&
        message.chatItem.typeChat === "group" &&
        showSettingGroup ? (
          <div className={cx("header-setting-group")}>
            <button
              onClick={() => {
                setShowSettingGroup(false);
              }}
              className={cx("icon-btn")}
            >
              <IconWrapper icon={SlArrowLeft} size={16} color="#000" />
            </button>
            <p>Quản lý nhóm</p>
          </div>
        ) : message &&
          message.chatItem.typeChat === "group" &&
          showMemberGroup ? (
          <div className={cx("header-setting-group")}>
            <button
              onClick={() => {
                setShowMemberGroup(false);
              }}
              className={cx("icon-btn")}
            >
              <IconWrapper icon={SlArrowLeft} size={16} color="#000" />
            </button>
            <p>Thành viên</p>
          </div>
        ) : message &&
          message.chatItem.typeChat === "group" &&
          !showSettingGroup &&
          !showMemberGroup ? (
          <p>Thông tin nhóm</p>
        ) : (
          <p>Thông tin hội thoại</p>
        )}
      </div>

      {/* content */}
      {message && message.chatItem.typeChat === "group" && showSettingGroup ? (
        <div className={cx("main")}>
          <div className={cx("view-wrapper")}>
            <label className="approval-label">
              Chế độ phê duyệt thành viên mới
            </label>
            <label className={cx("switch")}>
              <input
                type="checkbox"
                id="approvalToggle"
                onChange={(e) => {
                  handleChangeApproval(e.target.checked);
                }}
              />
              <span className={cx("slider")}></span>
            </label>
          </div>
          <div className={cx("view-wrapper")}>
            <button
              className="approval-label"
              onClick={() => {
                setShowTransferLeader(true);
                setShowSettingGroup(false);
              }}
            >
              Chuyển quyền nhóm trường
            </button>
          </div>
          <div className={cx("actions-container")}>
            <button
              className={cx("delete-member")}
              onClick={() => {
                setShowRemoveMemberGroup(true);
              }}
            >
              Xóa thành viên khỏi nhóm
            </button>

            {showRemoveMemberGroup && (
              <RemoveMemberGroup
                onClose={() => setShowRemoveMemberGroup(false)}
                chat={message?.chatItem}
              />
            )}

            <button
              className={cx("delete-group-btn")}
              onClick={() => {
                handleDissolutionGroup();
                setShowSettingGroup(false);
              }}
            >
              Giải tán nhóm
            </button>
          </div>
        </div>
      ) : message &&
        message.chatItem.typeChat === "group" &&
        showMemberGroup ? (
        <div className={cx("member-group-view")}>
          {isLeader && (
            <div className={cx("member-approval")}>
              <h4>Yêu cầu tham gia nhóm</h4>
              {message?.chatItem.memberWaitApproval.map((item) => {
                return (
                  <div className={cx("member-item")}>
                    <UserAvatar imgUrl={item.avatar + ""} size={45} />
                    <div style={{ flex: 1 }}>
                      <p>{item.name}</p>
                      <div className={cx("actions")}>
                        <button className={cx("decline-button")}>
                          Từ chối
                        </button>
                        <button
                          className={cx("accept-button")}
                          onClick={() => {
                            handleApproval(item);
                          }}
                        >
                          Đồng ý
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className={cx("member-list")}>
            <h4>
              Danh sách thành viên ({message && message.chatItem.member.length})
            </h4>
            <div>
              {message &&
                message?.chatItem.member.map((item) => {
                  const isLeader = item.phone === message?.chatItem.phoneLeader;
                  return (
                    <div key={item.phone} className={cx("member-item")}>
                      <UserAvatar imgUrl={item.avatar + ""} size={45} />
                      <div>
                        <p>{item.name}</p>
                        {isLeader && (
                          <span className={cx("leader-label")}>
                            Trưởng nhóm
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      ) : (
        <div className={cx("main")}>
          <div className={cx("header-info")}>
            {message && message?.chatItem.typeChat === "group" ? (
              <UserAvatar imgUrl={message.chatItem.avatar + ""} />
            ) : message &&
              message?.chatItem.typeChat === "single" &&
              infoUser ? (
              <UserAvatar imgUrl={infoUser.avatar + ""} />
            ) : !infoUser && dataNotFriend?.avatar ? (
              <UserAvatar imgUrl={dataNotFriend.avatar + ""} />
            ) : (
              <span className={cx("avatar")}>
                {getInitials(dataNotFriend?.name + "")}
              </span>
            )}

            <div className={cx("name")}>
              <p className={cx("name-text")}>
                {message && message?.chatItem.typeChat === "group"
                  ? message && message.chatItem.nameChat
                  : message &&
                    message?.chatItem.typeChat === "single" &&
                    infoUser &&
                    infoUser.name
                  ? infoUser?.name
                  : dataNotFriend
                  ? dataNotFriend?.name
                  : "Không xác định"}
              </p>
              <div
                className={cx("icon")}
                onClick={() => setShowModalChangeName(true)}
              >
                <IconWrapper icon={AiOutlineEdit} size={16} color="#000" />
              </div>
              {showModalChangeName && (
                <ChangeNameChat
                  onClose={() => setShowModalChangeName(false)}
                  chat={message}
                />
              )}
            </div>

            {/* tool */}
            <div className={cx("tools")}>
              <div className={cx("tool-item")}>
                <div className={cx("icon")}>
                  <IconWrapper icon={FaRegBell} size={20} color="#000" />
                </div>
                <p>Tắt thông báo</p>
              </div>
              <div className={cx("tool-item")}>
                <div className={cx("icon")}>
                  <IconWrapper icon={BsPinAngle} size={20} color="#000" />
                </div>
                <p>Ghim hội thoại</p>
              </div>
              <div className={cx("tool-item")}>
                <div className={cx("icon")}>
                  <IconWrapper
                    icon={AiOutlineUsergroupAdd}
                    size={20}
                    color="#000"
                  />
                </div>
                <p>
                  {message && message.chatItem.typeChat === "group"
                    ? "Thêm thành viên"
                    : "Tạo nhóm trò chuyện"}
                </p>
              </div>

              {message && message.chatItem.typeChat === "group" && (
                <div
                  className={cx("tool-item")}
                  onClick={() => {
                    if (isLeader) {
                      setShowSettingGroup(true);
                    } else {
                      setPopupMessage("Bạn không phải là trưởng nhóm");
                      setPopupType("error");
                      setIsPopupOpen(true);
                    }
                  }}
                >
                  <div className={cx("icon")}>
                    <IconWrapper
                      icon={IoSettingsOutline}
                      size={20}
                      color="#000"
                    />
                  </div>
                  <p>Quản lý nhóm</p>
                </div>
              )}
            </div>
          </div>

          {message && message.chatItem.typeChat === "group" && (
            <div className={cx("general-info")}>
              <CollapsibleSection title="Thành viên nhóm">
                <div
                  className={cx("general-info-item")}
                  onClick={() => {
                    setShowMemberGroup(true);
                  }}
                >
                  <IconWrapper icon={GrGroup} size={22} color="#000" />
                  <p>Thành viên nhóm</p>
                </div>
              </CollapsibleSection>
            </div>
          )}

          <div className={cx("general-info")}>
            <div className={cx("general-info-item")}>
              <IconWrapper icon={LuAlarmClock} size={24} color="#000" />
              <p>Danh sách nhắc hẹn</p>
            </div>
            {message && message?.chatItem.typeChat === "group" ? (
              <div className={cx("general-info-item")}>
                <IconWrapper icon={PiNote} size={24} color="#000" />
                <p>Ghi chú, ghim, bình chọn</p>
              </div>
            ) : (
              <div className={cx("general-info-item")}>
                <IconWrapper icon={HiOutlineUsers} size={24} color="#000" />
                <p>8 mutual groups</p>
              </div>
            )}
          </div>

          {sharedMedia.map((media) => (
            <div className={cx("general-info")} key={media.id}>
              <CollapsibleSection title={media.title}>
                <div className={cx("media-container")}>
                  <div
                    className={cx(
                      "media-content",
                      media.title.toLowerCase().replace(/[^a-z0-9-]+/g, "-")
                    )}
                  >
                    {Array.isArray(media.children) &&
                    media.children.length > 0 ? (
                      media.children
                        .slice(0, media.title === "Photos/Videos" ? 8 : 3)
                        .map((child) => {
                          if (media.id === 1 && "urlImg" in child) {
                            return (
                              <img
                                key={child.id}
                                src={child.urlImg}
                                alt="media"
                              />
                            );
                          } else if (media.id === 2 && "file" in child) {
                            return (
                              <div key={child.id} className={cx("file-item")}>
                                <IconWrapper
                                  icon={BiSolidFileDoc}
                                  size={50}
                                  color={"#23B4E5"}
                                />
                                <div className={cx("file-info")}>
                                  <p>{child.file}</p>
                                  <div className={cx("file-info-detail")}>
                                    <span>{child.capacity}</span>
                                    <span>{child.date}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          } else if (media.id === 3 && "link" in child) {
                            return (
                              <div key={child.id} className={cx("link-item")}>
                                <div className={cx("link-icon")}>
                                  <IconWrapper
                                    icon={GoLink}
                                    size={16}
                                    color={"#081b3a"}
                                  />
                                </div>
                                <div className={cx("link-info")}>
                                  <p>{child.title}</p>
                                  <div className={cx("link-detail")}>
                                    <a
                                      href={child.link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {child.link}
                                    </a>
                                    <span>{child.date}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })
                    ) : (
                      <div className={cx("no-content")}>
                        No content available
                      </div>
                    )}
                  </div>

                  {media.children.length > 0 && (
                    <div className={cx("view-all")}>
                      <button>View all</button>
                    </div>
                  )}
                </div>
              </CollapsibleSection>
            </div>
          ))}

          {/* <div className={cx("general-info")}>
            <CollapsibleSection title="Privacy settings">
              <div className={cx("general-info-item")}>
                <IconWrapper icon={LuClock12} size={24} color="#000" />
                <div className={cx("pri1")}>
                  <div className={cx("pri2")}>
                    <p>Disappearing messages</p>
                    <IconWrapper icon={GoQuestion} size={16} color="#000" />
                  </div>
                  <span>Never</span>
                </div>
              </div>
              <div className={cx("pri3")}>
                <div className={cx("pri4")}>
                  <IconWrapper
                    icon={AiOutlineEyeInvisible}
                    size={24}
                    color="#000"
                  />
                  <p>Hide conversation</p>
                </div>
                <IconWrapper
                  icon={PiToggleRightFill}
                  size={28}
                  color="#5a6981"
                />
              </div>
            </CollapsibleSection>
          </div> */}

          <div className={cx("general-info")}>
            <div className={cx("general-info-item")}>
              <IconWrapper
                icon={MdOutlineReportProblem}
                size={24}
                color="#000"
              />
              <p>Báo xấu</p>
            </div>
            <div className={cx("general-info-item", "danger")}>
              <IconWrapper icon={AiOutlineDelete} size={24} color="#c31818" />
              <p>Xóa lịch sử trò chuyện</p>
            </div>
            {message && message.chatItem.typeChat === "group" && (
              <div
                className={cx("general-info-item", "danger")}
                onClick={() => {
                  if (isLeader) {
                    setShowTransferLeader(true);
                  } else {
                    handleLeaveGroup();
                  }
                }}
              >
                <IconWrapper icon={FiLogOut} size={24} color="#c31818" />
                <p>Rời nhóm</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hiển thị thông báo popup */}
      <PopupNotification
        message={popupMessage}
        type={popupType}
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
      {showTransferLeader && (
        <TransferLeader
          onClose={() => setShowTransferLeader(false)}
          chat={message?.chatItem}
        />
      )}
    </div>
  );
}

export default Conversation;
