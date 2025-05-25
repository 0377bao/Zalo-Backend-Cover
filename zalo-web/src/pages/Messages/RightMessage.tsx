import React, { use, useCallback, useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import styles from "./RightMessage.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineFontColors,
  AiOutlineUsergroupAdd,
  BiSolidFileDoc,
  BsCameraVideo,
  BsPinAngle,
  FaFileAlt,
  FaRegAddressCard,
  GoDownload,
  GoSmiley,
  HiMiniEllipsisHorizontal,
  IoImageOutline,
  IoIosArrowDown,
  IoIosArrowUp,
  IoIosHeart,
  IoIosHeartEmpty,
  IoIosSearch,
  IoMdSend,
  LuMessageSquareText,
  LuSticker,
  MdContentCopy,
  MdOutlineQuickreply,
  MdOutlineReply,
  RiDoubleQuotesR,
  SlPaperClip,
  TbLayoutSidebarRightFilled,
  TbMessageCircleX,
} from "components/icons/icons";
import Conversation from "./Conversation";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { MessageItem, UserProp } from "data/data";
import axiosInstance from "config/api";
import { socketNotification } from "config/socketNotification";
import { setNotificationRequestSent } from "features/notification/notificationSlice";
import { calculateTimeDifference, getInitials } from "utils";
import {
  addListMessage,
  addMesPin,
  addMessageToChat,
  addReactMes,
  removeChat,
  removeMes,
  RemoveMesPin,
  setRekove,
} from "features/cartMessage/cartMessageSlice";
import PopupNotification from "components/Popup/PopupNotification";
import { FriendRequest } from "pages/Contacts/RightContact";
import ShareMessage from "components/ShareMessage/ShareMessage";
import CreateGroup from "components/CreateGroup/CreateGroup";
import SearchMessage from "./SearchMessage";
import VideoModal from "components/callVideo/VideoModal";
import ShowImage from "components/ShowImage/ShowImage";

const cx = classNames.bind(styles);

const stickerSets = [
  {
    id: 0,
    avatar:
      "https://i.pinimg.com/736x/38/e8/d2/38e8d299e1c2995cc810072a42dda757.jpg",
    stickers: [
      "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
      "https://gifdb.com/images/thumbnail/calm-tonton-friends-thinking-3rrk8frj4oj0j48r.gif",
    ],
  },
  {
    id: 1,
    avatar:
      "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
    stickers: [
      "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
    ],
  },
  {
    id: 2,
    avatar: "https://cdn-icons-png.flaticon.com/512/742/742753.png",
    stickers: [
      "https://cdn-icons-png.flaticon.com/512/742/742764.png",
      "https://cdn-icons-png.flaticon.com/512/742/742766.png",
      "https://cdn-icons-png.flaticon.com/512/742/742768.png",
      "https://cdn-icons-png.flaticon.com/512/742/742755.png",
      "https://cdn-icons-png.flaticon.com/512/742/742752.png",
      "https://cdn-icons-png.flaticon.com/512/742/742755.png",
      "https://cdn-icons-png.flaticon.com/512/742/742756.png",
      "https://cdn-icons-png.flaticon.com/512/742/742758.png",
      "https://cdn-icons-png.flaticon.com/512/742/742760.png",
    ],
  },
];

function RightMessage() {
  const dispatch = useDispatch();
  const [isSearchMessageVisible, setIsSearchMessageVisible] =
    useState<boolean>(false);
  const [isConversationVisible, setIsConversationVisible] = useState(true);
  const [isAddFriend, setIsAddFriend] = useState(false);
  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  const token = localStorage.getItem("accessToken") || null;
  const [listMesPin, setListMesPin] = useState<MessageItem[] | undefined>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showAddGroup, setShowAddGroup] = useState<boolean>(false);
  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );

  const listChat = useSelector(
    (state: RootState) => state.cartMessage.listChat
  );
  const chatItem = listChat.find(
    (chatItem) => chatItem.chatItem.chatID === selectedMessageId
  );

  let [dataNotFriend, setDataNotFriend] = React.useState<UserProp>();

  const notificationRequestSent = useSelector(
    (state: RootState) => state.notification.isNotificationRequestSent
  );
  const listFriendRequestSent = useSelector(
    (state: RootState) => state.contactList.listFriendRequestSent
  );
  const listFriend = useSelector(
    (state: RootState) => state.contactList.listFriend
  );
  const notificationRequestCancel = useSelector(
    (state: RootState) => state.notification.isNotificationCancel
  );
  const sreachMessage = useSelector(
    (state: RootState) => state.cartMessage.sreachMessage
  );

  const [FriendRequestSents, setFriendRequestSents] = useState<FriendRequest[]>(
    listFriendRequestSent
  );
  const [isClickAddFriend, setIsClickAddFriend] = useState(false);
  const [isAddFriendFail, setIsAddFriendFail] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [showMenuPin, setShowMenuPin] = useState<string>();
  const [isExpandedMesPin, setIsExpandedMesPin] = useState<boolean>(false);
  const [reactedMessages, setReactedMessages] = useState<Set<Number>>(
    new Set()
  );
  const [showReply, setShowReply] = useState<MessageItem | null>(null);
  const [showStickerPicker, setShowStickerPicker] = useState<boolean>(false);
  const [activeTabSticker, setActiveTabSticker] = useState<number>(0);
  const [showModalForward, setShowModalForward] = useState<string | null>(null);
  const [isSendMessage, setIsSendMessage] = useState(true);
  const [isModalVideoOpen, setIsModalVideoOpen] = useState(false);
  const [showImage, setShowImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  // search message
  const messageRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [highlightedMessageId, setHighlightedMessageId] = useState<
    string | null
  >(null);

  // lấy thêm tin nhắn khi cuộn
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // popup thông báo
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState<
    "success" | "error" | "info" | "confirm"
  >("info");

  // xử lý khi nhấn vào người dùng chưa kết bạn
  const handleClick = async () => {
    try {
      const res = await axiosInstance.get(
        `/user-service/api/user/getDetailUserByPhone/${selectedMessageId}`
      );
      const data = res.data;
      setDataNotFriend(data.data);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {
    if (!chatItem) {
      handleClick();
    }
  }, [selectedMessageId]);

  useEffect(() => {
    setFriendRequestSents([
      ...listFriendRequestSent,
      {
        receiver: dataNotFriend,
      },
    ]);
  }, [isClickAddFriend]);
  useEffect(() => {
    if (isAddFriendFail) {
      setFriendRequestSents(
        listFriendRequestSent.filter(
          (item) => item.receiver?.userID !== dataNotFriend?.userID
        )
      );
    }
  }, [dataNotFriend]);
  useEffect(() => {
    if (notificationRequestCancel) {
      setIsAddFriendFail(true);
    }
  }, [notificationRequestCancel]);

  // nhấn nút gửi yêu cầu kết bạn
  const handleRequestFriend = async () => {
    setIsClickAddFriend(!isClickAddFriend);
    setIsAddFriend(true);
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
    setPopupMessage(`Đã gửi lời mời kết bạn đến ${dataNotFriend?.name}`);
    setPopupType("success");
    setIsPopupOpen(true);
  };

  // kiểm tra người dùng đã kết bạn hay chưa
  const isFriend = listFriend.some(
    (friend) => friend.userID === dataNotFriend?.userID
  );
  // kiểm tra người dùng đã gửi yêu cầu kết bạn hay chưa
  const isRequestSent = FriendRequestSents.some(
    (request) => request.receiver?.userID === dataNotFriend?.userID
  );
  // so sánh để tìm người mình nhắn tin
  const infoUser = chatItem?.chatItem.member.find(
    (item) => item.phone !== currentUser?.phone
  );

  // unmount de cap nhap lastRead
  useEffect(() => {
    socketNotification.emit("update time last read", {
      userID: currentUser?.userID,
      chatID: selectedMessageId,
      phoneSender: currentUser.phone,
      timeLastRead: new Date().toISOString(),
      token: token,
    });
    socketNotification.on("update time last read fail ", (errorData) => {
      console.error("Gửi tin nhắn thất bại:", errorData);
      // Hiển thị thông báo lỗi cho người dùng nếu cần
    });
    setHasMore(true);
    return () => {
      socketNotification.emit("update time last read", {
        userID: currentUser?.userID,
        chatID: selectedMessageId,
        phoneSender: currentUser.phone,
        timeLastRead: new Date().toISOString(),
        token: token,
      });
      console.log({
        userID: currentUser?.userID,
        chatID: selectedMessageId,
        phoneSender: currentUser.phone,
        timeLastRead: new Date().toISOString(),
        token: token,
      });
      socketNotification.on("update time last read fail ", (errorData) => {
        console.error("Gửi tin nhắn thất bại:", errorData);
        // Hiển thị thông báo lỗi cho người dùng nếu cần
      });
    };
  }, [selectedMessageId]);
  // phần nhắn tin
  const [messageText, setMessageText] = useState<string>("");
  const [listMesNew, setListMesNew] = useState<MessageItem[] | undefined>(
    chatItem?.chatItem.listMessage
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (isSendMessage) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setIsSendMessage(false);
    }
  }, [chatItem]);
  // khi có tin nhắn mới
  useEffect(() => {
    if (chatItem) {
      setListMesNew(chatItem.chatItem.listMessage);
      setListMesPin(chatItem?.chatItem.listMessagePin);
      const newReactedMessages = new Set(reactedMessages);
      const listMesReact = chatItem?.chatItem.listMessage.forEach((msg) => {
        if (msg.phoneMemberReact && msg.phoneMemberReact.length > 0) {
          newReactedMessages.add(Number(msg.messageID?.slice(8)));
        }
      });
      setReactedMessages(newReactedMessages);
    }
    if (dataNotFriend) {
      setListMesNew([]);
    }
  }, [selectedMessageId, dataNotFriend, dispatch]);

  useEffect(() => {
    // Lắng nghe tin nhắn mới đến
    socketNotification.on("There's an incoming message", (newMessage) => {
      console.log("newMessage", newMessage.chatID);
      if (newMessage.chatID === selectedMessageId) {
        const formattedMessage: MessageItem = {
          chatID: newMessage.chatID,
          content: newMessage.content,
          phoneSender: newMessage.phoneSender,
          time: newMessage.time,
          type: newMessage.type,
          isPinned: newMessage.isPinned,
          messageID: newMessage.messageID,
          isMessageRevoke: newMessage.isMessageRevoke,
          phoneMemberDelete: newMessage.phoneMemberDelete,
          phoneMemberReact: newMessage.phoneMemberReact,
          replyMessageID: newMessage.replyMessageID,
        };
        dispatch(
          addMessageToChat({
            chatID: selectedMessageId!,
            message: formattedMessage,
          })
        );
      }
      setIsUploading(false);
    });

    //(Tùy chọn) Lắng nghe lỗi gửi tin nhắn
    socketNotification.on("sent message fail", (errorData) => {
      console.error("Gửi tin nhắn thất bại:", errorData);
      // Hiển thị thông báo lỗi cho người dùng nếu cần
    });

    // Lắng nghe sự kiện ghim tin nhắn
    socketNotification.on("Has message been pined", (data) => {
      console.log("chatId", data.chatID);
      if (data.chatID === selectedMessageId) {
        console.log("messagePin", data.messagePin);
        console.log("messageNotifyPin", data.messageNotifyPin);
        setListMesPin(chatItem?.chatItem.listMessagePin);
        dispatch(
          addMessageToChat({
            chatID: selectedMessageId!,
            message: data.messageNotifyPin,
          })
        );
        dispatch(
          addMesPin({
            chatID: selectedMessageId!,
            message: data.messagePin,
          })
        );
      }
    });

    // Lắng nghe sự kiện thu hồi tin nhắn
    socketNotification.on("Has message been revoked", (data) => {
      console.log("messageRevoke", data.messageRevoke);
      dispatch(
        setRekove({
          chatID: selectedMessageId!,
          mesID: data.messageRevoke.messageID,
        })
      );
    });

    // Lắng nghe sự kiện bỏ ghim tin nhắn
    socketNotification.on("Message has been unpinned", (data) => {
      console.log("messageUnPin", data.messageUnPin);
      dispatch(
        RemoveMesPin({
          chatID: selectedMessageId!,
          message: data.messageUnPin,
        })
      );
      dispatch(
        addMessageToChat({
          chatID: selectedMessageId!,
          message: data.messageNotifyPin,
        })
      );
    });

    // Lắng nghe sự kiện phản ứng tin nhắn
    socketNotification.on("Has message been reacted", (data) => {
      console.log("messageReact", data.message);
      console.log("mes", selectedMessageId);
      dispatch(
        addReactMes({
          chatID: selectedMessageId!,
          mesID: data.message.messageID,
          phoneSender: {
            avatar: data.phoneSender.avatar,
            name: data.phoneSender.name,
            phone: data.phoneSender.phone,
            userID: data.phoneSender.userID,
          },
        })
      );
    });
    // Lắng nghe sự kiện bỏ react tin nhắn
    socketNotification.on("Has message been un reacted", (data) => {
      console.log("messageUnReact", data);
      dispatch(
        addReactMes({
          chatID: selectedMessageId!,
          mesID: data.message.messageID,
          phoneSender: {
            avatar: data.phoneSender.avatar,
            name: data.phoneSender.name,
            phone: data.phoneSender.phone,
            userID: data.phoneSender.userID,
          },
        })
      );
    });
    // Lắng nghe sự kiện xóa tin nhắn
    socketNotification.on("Has message been removed", (data) => {
      console.log("messageDelete", data);
    });

    return () => {
      // Ngắt kết nối sự kiện khi component bị hủy
      socketNotification.off("There's an incoming message");
      socketNotification.off("sent message fail");
      socketNotification.off("Has message been pined");
      socketNotification.off("Has message been revoked");
      socketNotification.off("Message has been unpinned");
      socketNotification.off("Has message been reacted");
      socketNotification.off("Has message been un reacted");
      socketNotification.off("Has message been removed");
    };
  }, [selectedMessageId]);

  // xử lý khi nhấn vào nút gửi tin nhắn
  const handleSendMessage = async () => {
    if (
      messageText.trim() !== "" &&
      selectedMessageId &&
      currentUser?.userID &&
      token
    ) {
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
        chatID: selectedMessageId,
        content: messageText,
        phoneSender: {
          phone: currentUser.phone,
          name: currentUser.name,
          avatar: currentUser.avatar,
          userID: currentUser.userID,
        },
        type: "text", // Mặc định là tin nhắn văn bản
        token: token,
        replyMessageID: showReply ? showReply.messageID : "",
      };
      // Phát sự kiện 'sent message' lên server
      socketNotification.emit("sent message", {
        ...newMessage,
        phoneSender: newMessage.phoneSender.phone,
      });
      if ("token" in newMessage) {
        delete newMessage.token; // Xóa token trước khi gửi đến server
      }
      if ("userID" in newMessage) {
        delete newMessage.userID; // Xóa userID trước khi gửi đến server
      }
      setMessageText("");
      setShowReply(null); // Đặt lại showReply về null sau khi gửi tin nhắn
    }
    setIsSendMessage(true);
  };

  // xử lý khi gửi hình ảnh
  const handleSendImgs = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsUploading(true);
    let type;
    let mes: string = "";
    if (e.target.files) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/")) {
        type = "image";
      } else {
        type = "file";
      }
    }
    if (!selectedMessageId || !currentUser?.userID || !token) return;

    const files: FileList | null = e.target.files;
    if (!files || files.length === 0) return;

    // Duyệt từng file
    for (let i = 0; i < files.length; i++) {
      if (i > 0) {
        mes += ";";
      }
      const file: File = files[i];
      const formData = new FormData();
      formData.append("file", file);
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

        mes += response.data.fileUrl; // tùy theo backend trả gì
        console.log("imageUrl", mes);
        // Gửi ảnh qua socket sau khi upload xong
      } catch (err) {
        console.error("Upload thất bại", err);
      }
    }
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
    } = {
      userID: currentUser.userID,
      time: new Date().toISOString(),
      chatID: selectedMessageId,
      content: mes,
      phoneSender: {
        phone: currentUser.phone,
        name: currentUser.name,
        avatar: currentUser.avatar,
        userID: currentUser.userID,
      },
      type: type,
      token: token,
    };
    socketNotification.emit("sent message", {
      ...newMessage,
      phoneSender: newMessage.phoneSender.phone,
    });
    console.log("files", newMessage);
    // Reset input để cho phép upload lại file giống
    e.target.value = "";
    setIsSendMessage(true);
  };

  // xử lý khi nhấn vào nút gửi sticker
  const handleSendSticker = (stickerUrl: string) => {
    setIsUploading(true);
    if (selectedMessageId && currentUser?.userID && token) {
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
      } = {
        userID: currentUser.userID,
        time: new Date().toISOString(),
        chatID: selectedMessageId,
        content: stickerUrl,
        phoneSender: {
          phone: currentUser.phone,
          name: currentUser.name,
          avatar: currentUser.avatar,
          userID: currentUser.userID,
        },
        type: "image",
        token: token,
      };
      socketNotification.emit("sent message", {
        ...newMessage,
        phoneSender: newMessage.phoneSender.phone,
      });
      setShowStickerPicker(false);
    }
    setIsSendMessage(true);
  };

  // ghim tin nhắn
  const handleGhimMessage = async (messageID: string | undefined) => {
    if (messageID) {
      if (chatItem?.chatItem.listMessagePin.length === 3) {
        setPopupMessage("Đã ghim tối đa 3 tin nhắn");
        setPopupType("error");
        setIsPopupOpen(true);
        return;
      }
      socketNotification.emit("pin message", {
        userID: currentUser.userID,
        phoneSender: currentUser.phone,
        chatID: selectedMessageId,
        messageID: messageID,
        token: token,
      });
      socketNotification.on("pin message fail", (errorData) => {
        console.error("Ghim tin nhắn thất bại:", errorData);
        // Hiển thị thông báo lỗi cho người dùng nếu cần
      });
    }
  };

  // bỏ ghim tin nhắn
  const handleUnPinMessage = async (messageID: string | undefined) => {
    if (messageID) {
      socketNotification.emit("un pin message", {
        userID: currentUser.userID,
        phoneSender: currentUser.phone,
        chatID: selectedMessageId,
        messageID: messageID,
        token: token,
      });
      socketNotification.on("unpin message fail", (errorData) => {
        console.error("Bỏ ghim tin nhắn thất bại:", errorData);
        // Hiển thị thông báo lỗi cho người dùng nếu cần
      });
    }
  };

  // thu hồi tin nhắn
  const handleRevokeMessage = async (messageID: string | undefined) => {
    if (messageID) {
      socketNotification.emit("revoke message", {
        userID: currentUser.userID,
        phoneSender: currentUser.phone,
        chatID: selectedMessageId,
        messageID: messageID,
        token: token,
      });
      socketNotification.on("revoke message fail", (errorData) => {
        console.error("Thu hồi tin nhắn thất bại:", errorData);
        // Hiển thị thông báo lỗi cho người dùng nếu cần
      });
    }
  };

  // xử lý phản ứng tin nhắn
  const handleReactMessage = async (
    messageID: number | null,
    mes: MessageItem | undefined
  ) => {
    console.log("messageID", messageID);
    if (messageID) {
      const mesID = "massage_" + messageID;
      if (
        mes?.phoneMemberReact?.some((item) => item.phone === currentUser.phone)
      ) {
        socketNotification.emit("un react message", {
          userID: currentUser.userID,
          phoneSender: currentUser.phone,
          chatID: selectedMessageId,
          messageID: mesID,
          token: token,
        });
      } else {
        socketNotification.emit("react message", {
          userID: currentUser.userID,
          phoneSender: currentUser.phone,
          chatID: selectedMessageId,
          messageID: mesID,
          token: token,
        });
      }
    }
    console.log("mes", mes);
  };

  // xử lý khi cuộn để lấy thêm tin nhắn
  const handleScroll = () => {
    const container = chatContainerRef.current;
    if (!container || isLoading || !hasMore) return;

    const isAtTop = container.scrollTop <= 3; // Kiểm tra nếu cuộn đến đầu
    console.log("scrollTop", isAtTop);
    if (isAtTop) {
      loadMoreMessages();
    }
  };

  // hàm load thêm tin nhắn
  const loadMoreMessages = async () => {
    if (!chatContainerRef.current) return;
    setIsLoading(true);

    const prevScrollHeight = chatContainerRef.current.scrollHeight;

    const requestData = {
      chatID: selectedMessageId,
      phoneSender: currentUser.phone,
      skipItem: chatItem?.chatItem.listMessage.length,
    };
    // Gọi API để lấy thêm tin nhắn
    const reponse = await axiosInstance.post(
      `/chat-service/api/chat/get-message-chat/${currentUser.userID}`,
      requestData
    );
    const newMessages: MessageItem[] = reponse.data.listChat;
    console.log("newMessages", newMessages);
    if (!newMessages) return;
    if (newMessages.length === 0) {
      setHasMore(false);
    } else {
      dispatch(
        addListMessage({
          chatID: selectedMessageId + "",
          messages: newMessages,
        })
      );

      // Đảm bảo không bị nhảy xuống dưới
      setTimeout(() => {
        const container = chatContainerRef.current;
        if (container) {
          const newScrollHeight = container.scrollHeight;
          container.scrollTop = newScrollHeight - prevScrollHeight;
        }
      }, 0);
    }
    setIsLoading(false);
  };
  // xử lý khi nhấn vào nút xóa tin nhắn
  const handleDeleteMessage = async (message: MessageItem | undefined) => {
    if (message) {
      socketNotification.emit("remove message", {
        userID: currentUser.userID,
        phoneSender: currentUser.phone,
        chatID: selectedMessageId,
        messageID: message.messageID,
        token: token,
      });
      socketNotification.on("delete message fail", (errorData) => {
        console.error("Xóa tin nhắn thất bại:", errorData);
        // Hiển thị thông báo lỗi cho người dùng nếu cần
      });
    }
    dispatch(
      removeMes({
        chatID: selectedMessageId!,
        messageRemove: message,
      })
    );
  };
  // xử lý khi nhấn nút callVideo
  const handleCall = () => {
    setIsModalVideoOpen(true); // Mở modal khi bắt đầu cuộc gọi
  };

  const handleCloseModal = () => {
    setIsModalVideoOpen(false); // Đóng modal khi kết thúc cuộc gọi
  };

  //xử lý scroll để highlight tin nhắn
  const scrollToMessage = (messageId: string) => {
    const target = messageRefs.current[messageId];
    if (target && chatContainerRef.current) {
      const container = chatContainerRef.current;
      container.scrollTop = target.offsetTop - 60; // điều chỉnh theo layout
      setHighlightedMessageId(messageId);
    }
  };

  useEffect(() => {
    if (sreachMessage && sreachMessage.keyword.length > 0) {
      const runFindMessage = async () => {
        await findMessage(chatItem?.chatItem.listMessage);
      };
      runFindMessage();
    }
  }, [sreachMessage]);

  useEffect(() => {
    if (sreachMessage && sreachMessage.keyword.length > 0) {
      const runFindMessage = async () => {
        await findMessage(chatItem?.chatItem.listMessage);
      };
      runFindMessage();
    }
  }, [chatItem?.chatItem.listMessage]);

  const findMessage = async (listMes: MessageItem[] | undefined) => {
    let attempts = 0;
    let found = false;
    if (!chatItem || !sreachMessage) {
      alert("Không có tin nhắn để tìm kiếm");
      return;
    }
    // Giới hạn số lần tránh lặp vô hạn
    const targetMsg = listMes?.find(
      (msg) =>
        msg.type === "text" && msg.messageID?.includes(sreachMessage.messageId)
    );
    console.log("attempts", attempts);
    console.log("targetMsg", targetMsg);
    console.log("currentMessages", chatItem?.chatItem.listMessage);
    if (targetMsg) {
      scrollToMessage(targetMsg.messageID!);
      return found;
    }
    // Nếu không tìm thấy, load thêm
    await loadMoreMessages();
    return found;
  };

  // set thời gian để highlight tin nhắn
  useEffect(() => {
    if (highlightedMessageId) {
      const timeout = setTimeout(() => {
        setHighlightedMessageId(null);
      }, 2000); // 2 giây
  
      return () => {
        clearTimeout(timeout);
      }
    }
  }, [highlightedMessageId]);
  
  return (
    <div className={cx("wrapper")}>
      <div
        className={cx("chat-message-container", {
          isConversationVisible: !isConversationVisible && !isSearchMessageVisible,
        })}
      >
        <div className={cx("header")}>
          <div className={cx("infor")}>
            {chatItem?.chatItem.typeChat === "group" ? (
              <UserAvatar imgUrl={chatItem.chatItem.avatar + ""} />
            ) : chatItem?.chatItem.typeChat === "single" && infoUser ? (
              <UserAvatar imgUrl={infoUser.avatar + ""} />
            ) : !infoUser && dataNotFriend?.avatar ? (
              <UserAvatar imgUrl={dataNotFriend.avatar + ""} />
            ) : (
              <span className={cx("avatar")}>
                {getInitials(dataNotFriend?.name + "")}
              </span>
            )}

            <div className={cx("name-status")}>
              <p className={cx("name")}>
                {chatItem?.chatItem.typeChat === "group"
                  ? chatItem.chatItem.nameChat
                  : chatItem?.chatItem.typeChat === "single" && infoUser?.name
                  ? infoUser?.name
                  : dataNotFriend
                  ? dataNotFriend?.name
                  : "Không xác định"}
              </p>
              {chatItem ? (
                <p className={cx("status")}>
                  Truy cập{" "}
                  {calculateTimeDifference(
                    chatItem.chatItem.listMessage.at(0)?.time + ""
                  )}{" "}
                  trước
                </p>
              ) : (
                <p></p>
              )}
            </div>
          </div>
          <div className={cx("function")}>
            {chatItem?.chatItem.typeChat === "group" && (
              <div className={cx("icon")} onClick={() => setShowAddGroup(true)}>
                <IconWrapper
                  icon={AiOutlineUsergroupAdd}
                  size={20}
                  color="#000"
                />
                {showAddGroup && (
                  <CreateGroup
                    chat={chatItem?.chatItem}
                    onClose={() => {
                      setShowAddGroup(false);
                    }}
                  />
                )}
              </div>
            )}
            <div className={cx("icon")} onClick={handleCall}>
              <IconWrapper icon={BsCameraVideo} size={20} color="#000" />
            </div>
            <div
              className={cx("icon", {
                active: isSearchMessageVisible,
              })}
              onClick={() => {
                setIsSearchMessageVisible(!isSearchMessageVisible);
                setIsConversationVisible(false);
              }}
            >
              <IconWrapper
                icon={IoIosSearch}
                size={20}
                color={isSearchMessageVisible ? "#005AE0" : "#000"}
              />
            </div>
            <div
              className={cx("icon", {
                active: isConversationVisible,
              })}
              onClick={() => {
                setIsConversationVisible(!isConversationVisible);
                setIsSearchMessageVisible(false);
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

        {!chatItem && !isFriend && !isRequestSent && (
          <div className={cx("not-friend")}>
            <p>Gửi yêu cầu tới người này</p>
            <button onClick={handleRequestFriend}>Gửi kết bạn</button>
          </div>
        )}
        {!chatItem && isRequestSent && (
          <div className={cx("not-friend")}>
            <p>Đã gửi yêu cầu tới người này</p>
          </div>
        )}

        {/* hiển thị tin nhắn ghim */}
        {chatItem?.chatItem.listMessagePin &&
          chatItem?.chatItem.listMessagePin.length > 0 && (
            <div className={cx("pin-wrapper")}>
              {!isExpandedMesPin ? (
                <div className={cx("pin-summary")}>
                  <div className={cx("pin-item")}>
                    <IconWrapper
                      icon={LuMessageSquareText}
                      color="#000"
                      size={18}
                    />
                    <div>
                      <p className={cx("pin-title")}>Tin nhắn</p>
                      <p className={cx("pin-preview")}>
                        {chatItem?.chatItem.listMessagePin[0]?.phoneSender.name}
                        :{" "}
                        {chatItem?.chatItem.listMessagePin[0].type ===
                        "image" ? (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            {chatItem?.chatItem.listMessagePin[0].content
                              .split(";")
                              .slice(0, 3)
                              .map((src, index) => (
                                <img
                                  src={src.trim()}
                                  alt="img"
                                  width={50}
                                  style={{
                                    objectFit: "cover",
                                    borderRadius: 4,
                                  }}
                                  key={index}
                                />
                              ))}
                          </div>
                        ) : chatItem?.chatItem.listMessagePin[0].type ===
                          "file" ? (
                          <div>
                            <IconWrapper
                              icon={FaFileAlt}
                              size={20}
                              color={"#23B4E5"}
                            />
                            {chatItem?.chatItem.listMessagePin[0]?.content}
                          </div>
                        ) : (
                          chatItem?.chatItem.listMessagePin[0]?.content
                        )}
                      </p>
                    </div>
                  </div>
                  <div className={cx("pin-summary-more")}>
                    {chatItem?.chatItem.listMessagePin &&
                      chatItem?.chatItem.listMessagePin.length > 1 && (
                        <button
                          className={cx("pin-toggle")}
                          onClick={() => setIsExpandedMesPin(true)}
                        >
                          +{chatItem?.chatItem.listMessagePin.length - 1} ghim
                          <IconWrapper
                            icon={IoIosArrowDown}
                            color="#000"
                            size={16}
                          />
                        </button>
                      )}
                    <button
                      className={cx("unpin-btn-container")}
                      onClick={() =>
                        setShowMenuPin(
                          chatItem?.chatItem.listMessagePin[0]?.messageID
                        )
                      }
                      onMouseLeave={() => setShowMenuPin("")}
                    >
                      <IconWrapper
                        icon={HiMiniEllipsisHorizontal}
                        color="#000"
                        size={20}
                      />
                      {showMenuPin ===
                        chatItem?.chatItem.listMessagePin[0]?.messageID && (
                        <div className={cx("menu-pin")}>
                          <div
                            className={cx("menu-item")}
                            onClick={() => {
                              handleUnPinMessage(
                                chatItem?.chatItem.listMessagePin[0]?.messageID
                              );
                            }}
                          >
                            <IconWrapper
                              icon={AiOutlineDelete}
                              color="#000"
                              size={18}
                            />
                            <p>Bỏ ghim</p>
                          </div>
                        </div>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className={cx("pin-expanded")}>
                  <div className={cx("pin-expanded-header")}>
                    <p>
                      Danh sách ghim ({chatItem?.chatItem.listMessagePin.length}
                      )
                    </p>
                    <button
                      className={cx("pin-toggle")}
                      onClick={() => setIsExpandedMesPin(false)}
                    >
                      Thu gọn{" "}
                      <IconWrapper icon={IoIosArrowUp} size={16} color="#000" />
                    </button>
                  </div>

                  <div className={cx("pin-list")}>
                    {chatItem?.chatItem.listMessagePin.map((msg, idx) => (
                      <div className={cx("pin-item")} key={idx}>
                        <IconWrapper
                          icon={LuMessageSquareText}
                          color="#000"
                          size={18}
                        />
                        <div className={cx("pin-info")}>
                          <p className={cx("pin-title")}>Tin nhắn</p>
                          <p className={cx("pin-preview")}>
                            {msg.phoneSender.name}:{" "}
                            {msg.type === "image" ? (
                              <img
                                src={msg.content}
                                height={30}
                                alt="Hình ảnh gửi"
                              />
                            ) : msg.type === "file" ? (
                              <div>
                                <IconWrapper
                                  icon={FaFileAlt}
                                  size={20}
                                  color={"#23B4E5"}
                                />
                                {msg.content}
                              </div>
                            ) : (
                              <div className="text-message">{msg.content}</div>
                            )}
                          </p>
                        </div>
                        <button
                          className={cx("unpin-btn-container")}
                          onClick={() => setShowMenuPin(msg.messageID)}
                          onMouseLeave={() => setShowMenuPin("")}
                        >
                          <IconWrapper
                            icon={HiMiniEllipsisHorizontal}
                            color="#000"
                            size={20}
                          />
                          {showMenuPin === msg.messageID && (
                            <div className={cx("menu-pin")}>
                              <div
                                className={cx("menu-item")}
                                onClick={() => {
                                  handleUnPinMessage(msg.messageID);
                                }}
                              >
                                <IconWrapper
                                  icon={AiOutlineDelete}
                                  color="#000"
                                  size={18}
                                />
                                <p>Bỏ ghim</p>
                              </div>
                            </div>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        {/* hiển thị tin nhắn */}
        <div
          className={cx("container")}
          key={selectedMessageId}
          onScroll={handleScroll}
          ref={chatContainerRef}
        >
          <div className={cx("message-list")}>
            {chatItem?.chatItem.listMessage?.length === 0 ? (
              <div></div>
            ) : (
              chatItem?.chatItem.listMessage
                ?.slice()
                .reverse()
                .map((msg, index) => {
                  const isMine = msg.phoneSender.phone === currentUser.phone;
                  return (
                    <div key={msg.messageID}>
                      {/* tin nhắn thông báo */}
                      {msg.type === "notify" ? (
                        <div
                          className={cx("notify")}
                          key={Number(msg.messageID?.slice(8))}
                        >
                          <p>{msg.content}</p>
                        </div>
                      ) : (
                        <div
                          ref={(el) => {
                            if (el && msg.messageID !== undefined) {
                              messageRefs.current[msg.messageID] = el;
                            }
                          }}
                          key={Number(msg.messageID?.slice(8))}
                          className={cx("message-wrapper", {
                            mine: isMine,
                            
                          })}
                          onMouseEnter={() => setHovered(index)}
                          onMouseLeave={() => setHovered(null)}
                        >
                          {!isMine && (
                            <UserAvatar
                              imgUrl={msg.phoneSender.avatar + ""}
                              size={40}
                            />
                          )}

                          {/* tin nhắn thu hồi */}
                          {msg.isMessageRevoke ? (
                            <div className={cx("bubble")}>
                              <p style={{ color: "#5a6981" }}>
                                Tin nhắn đã được thu hồi
                              </p>
                              <span className={cx("time")}>
                                {new Date(msg.time).toLocaleTimeString(
                                  "vi-VN",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </span>
                            </div>
                          ) : (
                            <>
                              <div
                                className={cx("bubble", {
                                  highlighted:
                                    msg.messageID === highlightedMessageId,
                                })}
                              >
                                {/* hiện tin nhắn reply */}
                                {msg.replyMessageID && (
                                  <div className={cx("reply-container")}>
                                    <div className={cx("reply-info")}>
                                      <div className={cx("reply-border")}></div>

                                      {msg.replyMessageID.type === "image" && (
                                        <div
                                          style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                          }}
                                        >
                                          {msg.replyMessageID.content
                                            .split(";")
                                            .slice(0, 3)
                                            .map((src, index) => (
                                              <img
                                                src={src.trim()}
                                                alt="img"
                                                width={50}
                                                style={{
                                                  objectFit: "cover",
                                                  borderRadius: 4,
                                                }}
                                                key={index}
                                              />
                                            ))}
                                        </div>
                                      )}
                                      <div className={cx("reply-content")}>
                                        <div className={cx("reply-header")}>
                                          {msg.phoneSender.name}
                                        </div>
                                        <p className={cx("content-preview")}>
                                          {msg.replyMessageID.type === "image"
                                            ? "[Hình ảnh]"
                                            : msg.replyMessageID.content}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {/* nội dung tin nhắn */}
                                <p className={cx("content")}>
                                  {msg.type === "image" ? (
                                    <div className={cx("image-grid")}>
                                      {msg.content
                                        .split(";")
                                        .map((src, index, array) => {
                                          const isThreeImages =
                                            array.length === 3;
                                          const isSingleImage =
                                            array.length === 1;
                                          const isLastInThree =
                                            isThreeImages && index === 2;
                                          return (
                                            <img
                                              key={index}
                                              src={src.trim()}
                                              alt={`image-${index}`}
                                              className={cx("image-content", {
                                                "full-width":
                                                  isLastInThree ||
                                                  isSingleImage,
                                              })}
                                              onClick={() => {
                                                setShowImage(true);
                                                setImageUrl(src.trim());
                                              }}
                                            />
                                          );
                                        })}
                                      {showImage && (
                                        <ShowImage
                                          urlImage={imageUrl}
                                          isOpen={showImage}
                                          onClose={() => setShowImage(false)}
                                        />
                                      )}
                                    </div>
                                  ) : msg.type === "file" &&
                                    msg.content.substring(
                                      msg.content.lastIndexOf(".") + 1
                                    ) === "mp4" ? (
                                    <video
                                      controls
                                      style={{
                                        maxWidth: "300px",
                                        objectFit: "cover",
                                      }}
                                      src={msg.content}
                                    ></video>
                                  ) : msg.type === "file" ? (
                                    <div className={cx("file-message")}>
                                      <div className={cx("file-container")}>
                                        <IconWrapper
                                          icon={FaFileAlt}
                                          size={50}
                                          color={"#23B4E5"}
                                        />
                                        <div className={cx("file-info")}>
                                          <p className="">
                                            {msg.content.substring(
                                              msg.content.lastIndexOf("-") + 1
                                            )}
                                          </p>
                                          <p className={cx("file-size")}>
                                            1.5 MB
                                          </p>
                                        </div>
                                      </div>
                                      <div className={cx("file-download")}>
                                        <a
                                          href={msg.content}
                                          download
                                          target="_blank"
                                          rel="noopener noreferrer"
                                        >
                                          <IconWrapper
                                            icon={GoDownload}
                                            size={20}
                                            color={"#23B4E5"}
                                          />
                                        </a>
                                      </div>
                                    </div>
                                  ) : (
                                    msg.content
                                  )}
                                </p>

                                <span className={cx("time")}>
                                  {new Date(msg.time).toLocaleTimeString(
                                    "vi-VN",
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}
                                </span>
                                {msg.phoneMemberReact?.length &&
                                msg.phoneMemberReact.length > 0 ? (
                                  <div className={cx("reaction-view")}>
                                    {msg.phoneMemberReact?.length}
                                    <IconWrapper
                                      icon={IoIosHeart}
                                      color={"#c31818"}
                                      size={16}
                                    />
                                  </div>
                                ) : (
                                  <p></p>
                                )}
                                {(hovered === index ||
                                  msg.phoneMemberReact?.some(
                                    (item) => item.phone === currentUser.phone
                                  )) && (
                                  <div
                                    className={cx("reaction")}
                                    onClick={() => {
                                      handleReactMessage(
                                        Number(msg.messageID?.slice(8)),
                                        msg
                                      );
                                    }}
                                  >
                                    <p style={{ display: "flex" }}>
                                      <IconWrapper
                                        icon={
                                          msg.phoneMemberReact?.some(
                                            (item) =>
                                              item.phone === currentUser.phone
                                          )
                                            ? IoIosHeart
                                            : IoIosHeartEmpty
                                        }
                                        color={
                                          msg.phoneMemberReact?.some(
                                            (item) =>
                                              item.phone === currentUser.phone
                                          )
                                            ? "#c31818"
                                            : "#000"
                                        }
                                        size={16}
                                      />
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* hiện dấu 3 chấm */}
                              {hovered === index && (
                                <div
                                  className={cx("three-dots")}
                                  onClick={() => {
                                    setHovered(index);
                                    setShowMenu(!showMenu);
                                  }}
                                >
                                  <IconWrapper
                                    icon={HiMiniEllipsisHorizontal}
                                    size={18}
                                    color="#000"
                                  />
                                  {/* hiện thị menu khi nhấn dots */}
                                  {showMenu && hovered === index && (
                                    <div className={cx("menu")}>
                                      <div
                                        className={cx("menu-item")}
                                        onClick={() => {
                                          setShowReply(msg);
                                          setShowMenu(false);
                                        }}
                                      >
                                        <IconWrapper
                                          icon={RiDoubleQuotesR}
                                          color="#000"
                                          size={18}
                                        />
                                        <p>Trả lời</p>
                                      </div>
                                      <div
                                        className={cx("menu-item")}
                                        onClick={() => {
                                          setShowMenu(false);
                                          if (msg.messageID)
                                            setShowModalForward(msg.messageID);
                                        }}
                                      >
                                        <IconWrapper
                                          icon={MdOutlineReply}
                                          color="#000"
                                          size={18}
                                        />
                                        <p>Chuyển tiếp</p>
                                      </div>

                                      <div
                                        className={cx("menu-item")}
                                        onClick={() => {
                                          handleGhimMessage(msg.messageID);
                                        }}
                                      >
                                        <IconWrapper
                                          icon={BsPinAngle}
                                          color="#000"
                                          size={18}
                                        />
                                        <p>Ghim tin nhắn</p>
                                      </div>
                                      <div className={cx("menu-item")}>
                                        <IconWrapper
                                          icon={MdContentCopy}
                                          color="#000"
                                          size={18}
                                        />
                                        <p>Sao chép</p>
                                      </div>
                                      {isMine && (
                                        <div
                                          className={cx("menu-item")}
                                          onClick={() => {
                                            handleRevokeMessage(msg.messageID);
                                          }}
                                        >
                                          <IconWrapper
                                            icon={TbMessageCircleX}
                                            color="#000"
                                            size={18}
                                          />
                                          <p>Thu hồi</p>
                                        </div>
                                      )}

                                      <div
                                        className={cx("menu-item")}
                                        style={{ color: "#c31818" }}
                                        onClick={() => {
                                          handleDeleteMessage(msg);
                                        }}
                                      >
                                        <IconWrapper
                                          icon={AiOutlineDelete}
                                          color="#c31818"
                                          size={18}
                                        />
                                        <p>Xóa phía tôi</p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* modal share mes */}
                              {showModalForward === msg.messageID && (
                                <ShareMessage
                                  mes={msg}
                                  onClose={() => setShowModalForward(null)}
                                />
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
            )}
            {isUploading && (
              <div className={cx("loading-overlay")}>
                <div className={cx("spinner")} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <div className={cx("chat-container")}>
          <div className={cx("chat-bar")}>
            {/* sticker */}
            <div className={cx("icons")}>
              <div
                className={cx("icon")}
                onClick={() => setShowStickerPicker(!showStickerPicker)}
              >
                <IconWrapper icon={LuSticker} size={20} color="#000" />
              </div>

              {showStickerPicker && (
                <div className={cx("sticker-container")}>
                  <div className={cx("sticker-header")}>
                    <div className={cx("sticker-tabs")}>
                      {stickerSets.map((set, index) => (
                        <img
                          key={index}
                          src={set.avatar}
                          className={cx("sticker-tab-img", {
                            active: index === activeTabSticker,
                          })}
                          onClick={() => setActiveTabSticker(index)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className={cx("sticker-picker")}>
                    {stickerSets[activeTabSticker].stickers.map((src, idx) => (
                      <div onClick={() => handleSendSticker(src)} key={idx}>
                        {" "}
                        <img
                          key={idx}
                          src={src}
                          className={cx("sticker-img")}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* image */}

              <label htmlFor="image-input">
                <div className={cx("icon")}>
                  <IconWrapper icon={IoImageOutline} size={20} color="#000" />
                  <input
                    id="image-input"
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: "none" }}
                    onChange={(e) => {
                      handleSendImgs(e);
                    }}
                  />
                </div>
              </label>

              {/* file */}
              <label htmlFor="file-input">
                <div className={cx("icon")}>
                  <IconWrapper icon={SlPaperClip} size={20} color="#000" />
                  <input
                    id="file-input"
                    type="file"
                    accept="*"
                    multiple
                    style={{ display: "none" }}
                    onChange={(e) => {
                      handleSendImgs(e);
                    }}
                  />
                </div>
              </label>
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

          <div className={cx("chat-input-container")}>
            {/* reply mes */}
            {showReply !== null && (
              <div
                className={cx("reply-container")}
                style={{ margin: " 10px 15px" }}
              >
                <div className={cx("reply-info")}>
                  <div className={cx("reply-border")}></div>
                  {showReply.type === "image" && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {showReply.content
                        .split(";")
                        .slice(0, 3)
                        .map((src, index) => (
                          <img
                            src={src.trim()}
                            alt="img"
                            width={50}
                            style={{
                              objectFit: "cover",
                              borderRadius: 4,
                            }}
                            key={index}
                          />
                        ))}
                    </div>
                  )}
                  {showReply.type === "file" && (
                    <div>
                      <IconWrapper
                        icon={FaFileAlt}
                        size={50}
                        color={"#23B4E5"}
                      />
                    </div>
                  )}
                  <div className={cx("reply-content")}>
                    <div className={cx("reply-header")}>
                      <IconWrapper
                        icon={RiDoubleQuotesR}
                        size={16}
                        color="#000"
                      />
                      <p>
                        Trả lời{" "}
                        <span>
                          {showReply.phoneSender.userID === currentUser.userID
                            ? "Bạn"
                            : showReply.phoneSender.name}
                        </span>
                      </p>
                    </div>
                    <p className={cx("content-preview")}>
                      {showReply.type === "image"
                        ? "[Hình ảnh]"
                        : showReply.type === "file"
                        ? "[File] " + showReply.content
                        : showReply.content}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowReply(null)}>
                  <IconWrapper icon={AiOutlineClose} size={18} color="#000" />
                </button>
              </div>
            )}

            <div className={cx("chat-input")}>
              <textarea
                placeholder="Type a message"
                className={cx("textarea")}
                onInput={(event) => {
                  const target = event.currentTarget as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = `${target.scrollHeight}px`;
                }}
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    messageText.trim() !== ""
                  ) {
                    event.preventDefault(); // Ngăn xuống dòng khi nhấn Enter
                    handleSendMessage();
                  }
                }}
              />
              <div className={cx("icons")}>
                <div className={cx("icon")}>
                  <IconWrapper icon={GoSmiley} size={22} color="#000" />
                </div>
                <div
                  className={cx("icon")}
                  onClick={handleSendMessage} // Gọi hàm handleSendMessage khi click
                >
                  <IconWrapper icon={IoMdSend} size={24} color="#005AE0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isConversationVisible && dataNotFriend && (
        <Conversation dataNotFriend={dataNotFriend} />
      )}
      {isConversationVisible && !dataNotFriend && (
        <Conversation messageId={chatItem?.chatItem.chatID} />
      )}

      {isSearchMessageVisible && <SearchMessage />}

      {/* Hiển thị thông báo popup */}
      <PopupNotification
        message={popupMessage}
        type={popupType}
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
      <VideoModal
        isOpen={isModalVideoOpen}
        onRequestClose={handleCloseModal}
        userId={currentUser.userID}
        targetUserId={infoUser?.userID}
      />
    </div>
  );
}

export default RightMessage;
