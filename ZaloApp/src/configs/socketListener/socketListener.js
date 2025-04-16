import { increase, decrease } from "../../redux/slice/NotifyAddFriendReducer";
import {
  addFriendAccepted,
  removeFriendAccepted,
} from "../../redux/slice/NotifyAddFriendReducer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosConfig from "../../utilities/axios";
import { initChatList, updateUnreadMessage } from "../../redux/slice/ChatReducer";
import store from "../../redux/store";

// getListChat
export const getListChatUser = async (phone, dispatch) => {
  try {
    const userJson = await AsyncStorage.getItem("userCurrent");
    const user = JSON.parse(userJson);

    const res = await axiosConfig(user.accessToken).get(
      `/chat-service/api/chat/get-group-chat/${phone}`
    );

    console.log(res.data);

    if (res.data.status === "OK" && Array.isArray(res.data.listChat)) {
      const oldList = store.getState().chatSlice.chatList;

      const friendList = res.data.listChat.map((friend, index) => {
        const isCurrentUserSender = friend.member?.[0]?.phone === phone;

        const friendInfo = isCurrentUserSender
          ? friend.member?.[1]
          : friend.member?.[0];

          const existingChat = oldList.find(
            (c) => c.chatID === friend.chatID
          );

        return {
          key: index + 1,
          name: friendInfo?.name,
          lastMessage:
            friend.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
          time: friend.listMessage?.[0]?.time || "Vừa xong",
          unread: existingChat?.unread || 0,
          pinned: false,
          image: { uri: friendInfo?.avatar || "default_uri" },
          coverImage: require("../../../assets/img/UserProfile/user_profile_bgExample.jpg"),
          autoUnread: existingChat?.autoUnread || false,
          isSender: isCurrentUserSender,
          userID: user.userID,
          chatID: friend.chatID,
          listMessage: friend.listMessage,
          currentUserPhone: user.phone,
        };
      });
      dispatch(initChatList(friendList));
    }
  } catch (err) {
    console.log("Lỗi lấy danh sách bạn bè:", err.message);
  }
};

export const socketListener = (socket, user, dispatch) => {
  // lắng nghe sự kiện nhận yêu cầu kết bạn phía người nhận
  socket.on("friend request received", (sender) => {
    console.log(user.userID + " received sender request", sender);
    dispatch(increase());
  });

  // lắng nghe sự kiện khi yêu cầu kết bạn được chấp nhận
  socket.on("Your friend request is accepted", async (receiver) => {
    console.log(user.userID + "send request be receiver accepted", receiver);
    console.log(receiver);
    socket.emit("register", user.userID);
    dispatch(decrease());
    dispatch(addFriendAccepted(receiver.receiver));
    // lay danh sach chat
    await getListChatUser(user.phone, dispatch);
  });

  socket.on("There's an incoming message", async (message) => {
    console.log("new message from other user", message);
    dispatch(updateUnreadMessage(message));
    await getListChatUser(user.phone, dispatch);
  });

  // lắng nghe sự kiện từ chối kết bạn của người nhận
  socket.on("Your friend request is declined", (receiver) => {
    console.log(user.userID + "sender request be removed by", receiver);
    dispatch(decrease());
    dispatch(removeFriendAccepted(receiver.receiver.id));
  });

  // lắng nghe sự kiện thu hồi lời mời kết bạn từ phía người gửi và hiển thị thông báo bên người nhận
  socket.on("Your friend request is canceled", ({ sender }) => {
    console.log(sender + "canceled request friend with " + `${user.userID}`);
    console.log(sender);
    dispatch(decrease());
  });
};
