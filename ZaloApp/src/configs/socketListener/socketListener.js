import { increase, decrease } from "../../redux/slice/NotifyAddFriendReducer";
import {
  addFriendAccepted,
  removeFriendAccepted,
} from "../../redux/slice/NotifyAddFriendReducer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosConfig from "../../utilities/axios";
import {
  addMemberWating,
  addNewConversation,
  addNewMessageInListMessageChatItem,
  decreaseNotify,
  increaseNotify,
  initArrChatBeHidden,
  initChatList,
  removeConversation,
  removeMemberInGroup,
  sortChatList,
  updateBackground,
  updateUnreadMessage,
} from "../../redux/slice/ChatReducer";
import store from "../../redux/store";
import { getAllRequestAddFriend } from "../initNotification/initNotification";
import { addMemberWatingAprove } from "../../redux/slice/FriendReducer";

let dispatchTemp = null;

// getListChat
export const getListChatUser = async (phone, dispatch) => {
  try {
    const userJson = await AsyncStorage.getItem("userCurrent");
    const user = JSON.parse(userJson);

    const res = await axiosConfig(user.accessToken).get(
      `/chat-service/api/chat/get-group-chat/${phone}`
    );

    console.log(res.data)

    if (res.data.status === "OK" && Array.isArray(res.data.listChat)) {
      const oldList = store.getState().chatSlice.chatList;

      const friendList = res.data.listChat
        .map((friend, index) => {
          const isCurrentUserSender = friend.member?.[0]?.phone === phone;

          const friendInfo = isCurrentUserSender
            ? friend.member?.[1]
            : friend.member?.[0];

          // tim đoạn hội thoại 2 người
          const existingChat = oldList.find((c) => c.chatID === friend.chatID);

          // tính tổng thông báo
          const unreadCount = friend.listMessage?.reduce((total, current) => {
            const timeA = new Date(current.time);
            const timeB = new Date(friend.timeLastRead);
            return timeA > timeB ? total + 1 : total;
          }, 0);

          return {
            key: index + 1,
            name:
              friend.typeChat === "group" ? friend.nameChat : friendInfo?.name,
            lastMessage:
              friend.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
            time: friend.listMessage?.[0]?.time || "Vừa xong",
            unread: existingChat?.unread || unreadCount,
            pinned: friend?.isPin || false,
            image: {
              uri:
                friend.typeChat === "group"
                  ? friend.avatar ||
                    "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain" // ← dùng avatar nhóm
                  : friendInfo?.avatar ||
                    "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain", // ← avatar người kia
            },
            coverImage: require("../../../assets/img/UserProfile/user_profile_bgExample.jpg"),
            autoUnread: existingChat?.autoUnread || false,
            isSender: isCurrentUserSender,
            userID: user.userID,
            chatID: friend.chatID,
            listMessage: friend?.listMessage || [],
            currentUserPhone: user.phone,
            typeChat: friend?.typeChat,
            nameChat: friend.nameChat,
            member: friend?.member || [],
            background: friend?.background,
            phoneLeader: friend?.phoneLeader,
            type: friend?.type,
            memberWaitApproval: friend?.memberWaitApproval || [],
            timeLastRead: friend?.timeLastRead,
            isHidden: friend?.isHidden || false,
            isDelete: friend?.isDelete || false
          };
        })
        .sort((a, b) => {
          const timeA = new Date(a.listMessage?.[0]?.time || 0).getTime();
          const timeB = new Date(b.listMessage?.[0]?.time || 0).getTime();
          return timeB - timeA;
        });
      // danh sách chat item isPin == true after sort
      const arrChatBePin = friendList
        .filter((i) => i.pinned == true && i.isHidden == false)
        .sort((a, b) => {
          const timeA = new Date(a.timeLastRead || 0).getTime();
          const timeB = new Date(b.timeLastRead || 0).getTime();
          return timeA - timeB;
        });
     
      const arrChatNotPin = friendList.filter((i) => i.pinned == false && i.isHidden == false);
     
      const arrChatBeHidden = friendList.filter(i => i.isHidden == true);
      
      if(arrChatBeHidden.length > 0) {
        dispatch(initArrChatBeHidden(arrChatBeHidden))
      }
      console.log("arr not pin", arrChatNotPin)
      dispatch(initChatList([...arrChatBePin, ...arrChatNotPin]));
    }
  } catch (err) {
    console.log("Lỗi lấy danh sách bạn bè:", err.message);
  }
};

const handleReceiveRequestFriend = async (sender) => {
  dispatchTemp(increase());
  await getAllRequestAddFriend(user.userID, dispatchTemp);
};

const handleAcceptedReceiveFriend = async (receiver) => {
  socket.emit("register", user.userID);
  dispatchTemp(decrease());
  dispatchTemp(addFriendAccepted(receiver.receiver));
  // lay danh sach chat
  await getListChatUser(user.phone, dispatchTemp);
};

const handleHaveNewMessage = async (message) => {
  console.log("----Nghe socket ngoài--------");
  console.log(message);
  const isNotifyTransferLeader =
    message?.type === "notify" &&
    message?.content?.includes("đã chuyển quyền nhóm trưởng cho") &&
    message?.phoneLeader?.phone === user.phone;

  if (isNotifyTransferLeader) {
    console.log("👑 Bạn đã được chuyển quyền trưởng nhóm!");
  }
  // console.log("-----Vao------");
  // dispatchTemp(
  //   addNewMessageInListMessageChatItem({
  //     content: message.content,
  //     replyMessageID: message?.replyMessageID || "",
  //     messageID: message.messageID,
  //     isPinned: message?.isPinned || false,
  //     chatID: message.chatID,
  //     isMessageRevoke: message?.isMessageRevoke || false,
  //     time: message.time,
  //     phoneMemberDelete: message?.phoneMemberDelete || [],
  //     phoneMemberReact: message?.phoneMemberReact || [],
  //     phoneSender: message.phoneSender,
  //     type: message.type,
  //   })
  // );
  // await getListChatUser(user.phone, dispatchTemp);
  if (message.phoneSender.phone != user.phone) {
    dispatchTemp(
      updateUnreadMessage({
        ...message,
        isMessageRevoke: false,
        isPinned: false,
      })
    );
    let chatListSort = store.getState().chatSlice.chatList.sort((a, b) => {
      const timeA = new Date(a.listMessage?.[0]?.time || 0).getTime();
      const timeB = new Date(b.listMessage?.[0]?.time || 0).getTime();
      return timeB - timeA;
    });
    dispatchTemp(sortChatList(chatListSort));
  }
};

const handleDeclineRequestFriend = (receiver) => {
  dispatchTemp(decrease());
  dispatchTemp(removeFriendAccepted({ id: receiver.receiver.id }));
};

const handleCancelRequestFriend = ({ sender }) => {
  dispatchTemp(decrease());
  dispatchTemp(removeFriendAccepted({ id: sender.userID }));
};

const handleUnPinMessage = async ({ messageNotifyPin }) => {
  if (user.phone != messageNotifyPin.phoneSender.phone)
    dispatchTemp(decreaseNotify());
  await getListChatUser(user.phone, dispatchTemp);
};

const handlePinMessage = async ({ messageNotifyPin }) => {
  if (user.phone != messageNotifyPin.phoneSender.phone)
    dispatchTemp(increaseNotify());
  await getListChatUser(user.phone, dispatchTemp);
};

const handleJoinGroupChat = ({ chat }) => {
  if (chat.phoneLeader != user.phone) {
    socket.emit("register", user.userID);
    const formatConversation = {
      name: chat.nameChat,
      lastMessage: chat.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
      time: chat.listMessage?.[0]?.time || "Vừa xong",
      unread: 0,
      pinned: chat.isPin,
      image: {
        uri:
          chat.avatar ||
          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain", // ← dùng avatar nhóm
      },
      coverImage: require("../../../assets/img/UserProfile/user_profile_bgExample.jpg"),
      autoUnread: false,
      isSender: true,
      userID: user.userID,
      chatID: chat.chatID,
      listMessage: [],
      currentUserPhone: user.phone,
      typeChat: chat?.typeChat,
      nameChat: chat.nameChat,
      member: chat?.member,
      background: chat?.background,
      phoneLeader: chat?.phoneLeader,
      type: chat?.type,
      memberWaitApproval: chat?.memberWaitApproval || [],
    };
    dispatchTemp(addNewConversation(formatConversation));
  }
};

const handleUpdateBackground = async ({ chat }) => {
  dispatchTemp(
    updateBackground({ chatID: chat.chatID, background: chat.background })
  );
};

const handleChangeAvatar = async ({ chatID, chat }) => {
  console.log("🖼 Avatar nhóm đã cập nhật:", chatID);

  // Cập nhật lại danh sách chat
  await getListChatUser(user.phone, dispatchTemp);
};

const handleBeAddChat = async ({ chat, phoneSender }) => {
  socket.emit("register", user.userID);
  const newListMemberChat = [...chat.member, phoneSender.phone];
  const arrInfoMember = newListMemberChat.map((item) => {
    return axiosConfig().get(
      `/user-service/api/user/getDetailUserByPhone/${item.phone}`
    );
  });
  const resultArrInfoMemberData = await Promise.all(arrInfoMember);
  const dataMember = resultArrInfoMemberData.map((res) => res.data.data);
  const formatDataMember = dataMember.map((item) => ({
    userID: item.userID,
    name: item.name,
    avatar: item.avatar,
    phone: item.phone,
  }));
  dispatchTemp(
    addNewConversation({
      ...chat,
      member: [...formatDataMember],
    })
  );
};

const handleBeApprovedWaitingChat = ({ chat, userAdd }) => {
  dispatchTemp(
    addMemberWating({ chatID: chat.chatID, phoneMemberAdd: userAdd })
  );
};

const handleBeRemoveFromChat = ({ chat, phoneSender }) => {
  dispatchTemp(removeConversation({ chatID: chat.chatID }));
};

const handleUpdateNameConversation = async ({ chatID, chat }) => {
  console.log("📛 Tên nhóm đã đổi:", chatID, "→", chat.nameChat);

  // Gọi lại API để cập nhật chatList trong Redux
  await getListChatUser(user.phone, dispatchTemp);
};

const handleBeApprovedChat = async ({ chat, phoneSender }) => {
  const newListMemberChat = [...chat.member, phoneSender.phone];
  const arrInfoMember = newListMemberChat.map((item) => {
    return axiosConfig().get(
      `/user-service/api/user/getDetailUserByPhone/${item.phone}`
    );
  });
  const resultArrInfoMemberData = await Promise.all(arrInfoMember);
  const dataMember = resultArrInfoMemberData.map((res) => res.data.data);
  const formatDataMember = dataMember.map((item) => ({
    userID: item.userID,
    name: item.name,
    avatar: item.avatar,
    phone: item.phone,
  }));
  dispatchTemp(
    addNewConversation({
      ...chat,
      member: [...formatDataMember],
    })
  );
};

const handleDeleteChat = ({ chat }) => {
  if (chat.phoneLeader != user.phone)
    dispatchTemp(removeConversation({ chatID: chat.chatID }));
};

export const offAllSocket = (socket, user, dispatch, navigation) => {
  dispatchTemp = dispatch;
  // lắng nghe sự kiện nhận yêu cầu kết bạn phía người nhận
  socket.off("friend request received", handleReceiveRequestFriend);

  // lắng nghe sự kiện khi yêu cầu kết bạn được chấp nhận
  socket.off("Your friend request is accepted", handleAcceptedReceiveFriend);

  socket.off("There's an incoming message", handleHaveNewMessage);

  // lắng nghe sự kiện từ chối kết bạn của người nhận
  socket.off("Your friend request is declined", handleDeclineRequestFriend);

  // lắng nghe sự kiện thu hồi lời mời kết bạn từ phía người gửi và hiển thị thông báo bên người nhận
  socket.off("Your friend request is cancel", handleCancelRequestFriend);

  // lắng nghe sự kiện pin tin nhắn
  socket.off("Has message been pined", handlePinMessage);

  // lắng nghe sự kiện unpin tin nhắn
  socket.off("Message has been unpinned", handleUnPinMessage);

  socket.off("you have joined the group", handleJoinGroupChat);

  socket.off("background chat has been updated", handleUpdateBackground);

  socket.off("avatar has been updated", handleChangeAvatar);

  socket.off("you have been added to the group chat", handleBeAddChat);

  socket.off(
    "There are member waiting to be approval",
    handleBeApprovedWaitingChat
  );

  socket.off("you have been removed from the group", handleBeRemoveFromChat);

  socket.off("name chat has been updated", handleUpdateNameConversation);
  socket.off(
    "you have been approved into the chat group",
    handleBeApprovedChat
  );
  // giải tán nhóm
  socket.off("chat has been deleted", handleDeleteChat);

  socket.off("offer", ({ offer, from, fromUser }) => {
    if (offer)
      socket.emit("answer", {
        answer,
        toUser: fromUser.userID,
        fromUser: user,
      });
  });
  socket.off("ice-candidate", ({ fromUser }) => {
    // chuyển vào cuộc gọi
    navigation.navigate("Calling", { item: fromUser, statusCall: true });
  });
};

export const socketListener = (socket, user, dispatch, navigation) => {
  dispatchTemp = dispatch;
  // lắng nghe sự kiện nhận yêu cầu kết bạn phía người nhận
  socket.on("friend request received", handleReceiveRequestFriend);

  // lắng nghe sự kiện khi yêu cầu kết bạn được chấp nhận
  socket.on("Your friend request is accepted", handleAcceptedReceiveFriend);

  socket.on("There's an incoming message", handleHaveNewMessage);

  // lắng nghe sự kiện từ chối kết bạn của người nhận
  socket.on("Your friend request is declined", handleDeclineRequestFriend);

  // lắng nghe sự kiện thu hồi lời mời kết bạn từ phía người gửi và hiển thị thông báo bên người nhận
  socket.on("Your friend request is cancel", handleCancelRequestFriend);

  // lắng nghe sự kiện pin tin nhắn
  socket.on("Has message been pined", handlePinMessage);

  // lắng nghe sự kiện unpin tin nhắn
  socket.on("Message has been unpinned", handleUnPinMessage);

  socket.on("you have joined the group", handleJoinGroupChat);

  socket.on("background chat has been updated", handleUpdateBackground);

  socket.on("avatar has been updated", handleChangeAvatar);

  socket.on("you have been added to the group chat", handleBeAddChat);

  socket.on(
    "There are member waiting to be approval",
    handleBeApprovedWaitingChat
  );

  socket.on("you have been removed from the group", handleBeRemoveFromChat);

  socket.on("name chat has been updated", handleUpdateNameConversation);
  socket.on("you have been approved into the chat group", handleBeApprovedChat);
  // giải tán nhóm
  socket.on("chat has been deleted", handleDeleteChat);

  socket.on("offer", ({ offer, from, fromUser }) => {
    if (offer)
      socket.emit("answer", {
        answer,
        toUser: fromUser.userID,
        fromUser: user,
      });
  });
  socket.on("ice-candidate", ({ fromUser }) => {
    // chuyển vào cuộc gọi
    navigation.navigate("Calling", { item: fromUser, statusCall: true });
  });
};
