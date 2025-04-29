import { increase, decrease } from "../../redux/slice/NotifyAddFriendReducer";
import {
  addFriendAccepted,
  removeFriendAccepted,
} from "../../redux/slice/NotifyAddFriendReducer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosConfig from "../../utilities/axios";
import {
  decreaseNotify,
  increaseNotify,
  initChatList,
  updateUnreadMessage,
} from "../../redux/slice/ChatReducer";
import store from "../../redux/store";
import { getAllRequestAddFriend } from "../initNotification/initNotification";
import { addMemberWatingAprove } from "../../redux/slice/FriendReducer";

// getListChat
export const getListChatUser = async (phone, dispatch) => {
  try {
    const userJson = await AsyncStorage.getItem("userCurrent");
    const user = JSON.parse(userJson);

    const res = await axiosConfig(user.accessToken).get(
      `/chat-service/api/chat/get-group-chat/${phone}`
    );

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

          return {
            key: index + 1,
            name:
              friend.typeChat === "group" ? friend.nameChat : friendInfo?.name,
            lastMessage:
              friend.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
            time: friend.listMessage?.[0]?.time || "Vừa xong",
            unread: existingChat?.unread || 0,
            pinned: false,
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
            listMessage: friend.listMessage,
            currentUserPhone: user.phone,
            typeChat: friend?.typeChat,
            nameChat: friend.nameChat,
            member: friend?.member,
            background: friend?.background,
            phoneLeader: friend?.phoneLeader,
            type: friend?.type,
            memberWaitApproval: friend?.memberWaitApproval,
          };
        })
        .sort((a, b) => {
          const timeA = new Date(a.listMessage?.[0]?.time || 0).getTime();
          const timeB = new Date(b.listMessage?.[0]?.time || 0).getTime();
          return timeB - timeA;
        });
      dispatch(initChatList(friendList));
    }
  } catch (err) {
    console.log("Lỗi lấy danh sách bạn bè:", err.message);
  }
};

export const socketListener = (socket, user, dispatch) => {
  // lắng nghe sự kiện nhận yêu cầu kết bạn phía người nhận
  socket.on("friend request received", async (sender) => {
    dispatch(increase());
    await getAllRequestAddFriend(user.userID, dispatch);
  });

  // lắng nghe sự kiện khi yêu cầu kết bạn được chấp nhận
  socket.on("Your friend request is accepted", async (receiver) => {
    socket.emit("register", user.userID);
    dispatch(decrease());
    dispatch(addFriendAccepted(receiver.receiver));
    // lay danh sach chat
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("There's an incoming message", async (message) => {
    const isNotifyTransferLeader =
      message?.type === "notify" &&
      message?.content?.includes("đã chuyển quyền nhóm trưởng cho") &&
      message?.phoneLeader?.phone === user.phone;

    if (isNotifyTransferLeader) {
      console.log("👑 Bạn đã được chuyển quyền trưởng nhóm!");
    }

    await getListChatUser(user.phone, dispatch);
    dispatch(updateUnreadMessage(message));
  });

  // lắng nghe sự kiện từ chối kết bạn của người nhận
  socket.on("Your friend request is declined", (receiver) => {
    dispatch(decrease());
    dispatch(removeFriendAccepted({ id: receiver.receiver.id }));
  });

  // lắng nghe sự kiện thu hồi lời mời kết bạn từ phía người gửi và hiển thị thông báo bên người nhận
  socket.on("Your friend request is cancel", ({ sender }) => {
    console.log("sender remove", sender);
    dispatch(decrease());
    dispatch(removeFriendAccepted({ id: sender.userID }));
  });

  // lắng nghe sự kiện pin tin nhắn
  socket.on("Has message been pined", async ({ messageNotifyPin }) => {
    if (user.phone != messageNotifyPin.phoneSender.phone)
      dispatch(increaseNotify());
    await getListChatUser(user.phone, dispatch);
  });

  // lắng nghe sự kiện unpin tin nhắn
  socket.on("Message has been unpinned", async ({ messageNotifyPin }) => {
    if (user.phone != messageNotifyPin.phoneSender.phone)
      dispatch(decreaseNotify());
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("you have joined the group", async ({ chat }) => {
    socket.emit("register", user.userID);
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("background chat has been updated", async (message) => {
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("avatar has been updated", async ({ chatID, chat }) => {
    console.log("🖼 Avatar nhóm đã cập nhật:", chatID);

    // Cập nhật lại danh sách chat
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("you have been added to the group chat", async (message) => {
    socket.emit("register", user.userID);
    await getListChatUser(user.phone, dispatch);
  });

  socket.on(
    "There are member waiting to be approval",
    async ({ chat, userAdd }) => {
      // gọi reducer add friend member
      await getListChatUser(user.phone, dispatch);
    }
  );

  socket.on("you have been removed from the group", async () => {
    console.log("-----nghe chat ngoài---------");
    await getListChatUser(user.phone, dispatch);
  });
  socket.on("name chat has been updated", async ({ chatID, chat }) => {
    console.log("📛 Tên nhóm đã đổi:", chatID, "→", chat.nameChat);

    // Gọi lại API để cập nhật chatList trong Redux
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("chat has been deleted", async ({ chat}) => {
    await getListChatUser(user.phone, dispatch);
  })

  socket.on("leave the chat", async ({ chatID }) => {
    console.log("👋 Bạn đã rời khỏi nhóm:", chatID);
    await getListChatUser(user.phone, dispatch);
  });
};
