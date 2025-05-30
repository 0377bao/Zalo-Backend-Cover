import React, { useCallback, useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ChatList, Profile, Contact, Explore, TimeLine } from "../screens";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { useDispatch, useSelector } from "react-redux";

import { Text, View } from "react-native";
import {
  socketListener,
  initNotification,
  getListChatUser,
  offAllSocket,
} from "../configs";
import { useSocket } from "../context/SocketProvider";
import { useFocusEffect } from "@react-navigation/native";
import {
  addMemberWating,
  addNewConversation,
  addNewMessageInListMessageChatItem,
  decreaseNotify,
  increaseNotify,
  initChatList,
  pinMessage,
  removeConversation,
  removeMemberInGroup,
  removeMessagePin,
  sortChatList,
  updateAvatarGroup,
  updateBackground,
  updateMemberWhenReceiveNotify,
  updateNameGroup,
  updateUnreadMessage,
  switchLeaderGroup
} from "../redux/slice/ChatReducer";
import {
  addFriendAccepted,
  removeFriendAccepted,
} from "../redux/slice/NotifyAddFriendReducer";
import { increase, decrease } from "../redux/slice/NotifyAddFriendReducer";
import store from "../redux/store";
import axiosConfig from "../utilities/axios";
import { getAllRequestAddFriend } from "../configs/initNotification/initNotification";

const TabNavigator = createBottomTabNavigator();

const Tab = ({ navigation }) => {
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  const notifyMessage = useSelector((state) => state.chatSlice.notifyMessage);

  const countNotify = useSelector((state) => state.notifySlice.value.count);
  const dispatch = useDispatch();

  const handleReceiveRequestFriend = async (sender) => {
    dispatch(increase());
    await getAllRequestAddFriend(user.userID, dispatch);
  };

  const handleAcceptedReceiveFriend = async (receiver) => {
    socket.emit("register", user.userID);
    dispatch(decrease());
    dispatch(addFriendAccepted(receiver.receiver));
    // lay danh sach chat
    await getListChatUser(user.phone, dispatch);
  };

  const handleUpdateMemberWhenNotify = (notify) => {
    const messageOne = "đã thêm";
    const messageTwo = "đã xóa";
    const messageThree = "đã phê duyệt";
    const messageFour = "đã rời khỏi nhóm";
    const messageFive = "đã chuyển quyền nhóm trưởng cho";

     if (notify.content.includes(messageFive)){
          dispatch(switchLeaderGroup({ phoneLeader: notify.phoneLeader.phone, chatId: notify.chatID }));
          console.log("Chuyển quyền trưởng nhóm:", notify.phoneLeader.phone);
        }

    if (
      notify.content.includes(messageOne) ||
      notify.content.includes(messageTwo) ||
      notify.content.includes(messageThree) ||
       notify.content.includes(messageFour)
    ) {
      (async () => {
        try {
          const res = await axiosConfig().get(
            `/chat-service/api/chat/get-group-chat/${user.phone}`
          );
          if (res.data.status == "OK") {
            const chatFind = res.data.listChat.find(
              (i) => i.chatID == notify.chatID
            );

            if (chatFind != null) {
              dispatch(
                updateMemberWhenReceiveNotify({
                  chatId: chatFind.chatID,
                  members: chatFind.member,
                })
              );
            }
          }
        } catch (err) {
          console.log(err);
        }
      })();
    }
  };

  const handleHaveNewMessage = (message) => {
    // console.log("----Nghe socket ngoài--------");
    // console.log(message);
    const isNotifyTransferLeader =
      message?.type === "notify" &&
      message?.content?.includes("đã chuyển quyền nhóm trưởng cho") &&
      message?.phoneLeader?.phone === user.phone;

    if (isNotifyTransferLeader) {
      console.log("👑 Bạn đã được chuyển quyền trưởng nhóm!");
    }

    if (message.phoneSender.phone != user.phone) {
      handleUpdateMemberWhenNotify(message);
      dispatch(
        updateUnreadMessage({
          ...message,
          isMessageRevoke: false,
          isPinned: false,
        })
      );
      let chatListSort = [...store.getState().chatSlice.chatList].sort(
        (a, b) => {
          const timeA = new Date(a.listMessage?.[0]?.time || 0).getTime();
          const timeB = new Date(b.listMessage?.[0]?.time || 0).getTime();
          return timeB - timeA;
        }
      );
      dispatch(sortChatList(chatListSort));
    }
  };

  const handleDeclineRequestFriend = (receiver) => {
    dispatch(decrease());
    dispatch(removeFriendAccepted({ id: receiver.receiver.id }));
  };

  const handleCancelRequestFriend = ({ sender }) => {
    dispatch(decrease());
    dispatch(removeFriendAccepted({ id: sender.userID }));
  };

  const handleUnPinMessage = ({ chatID, messageUnPin, messageNotifyPin }) => {
    dispatch(
      removeMessagePin({ chatId: chatID, messId: messageUnPin.messageID })
    );
    dispatch(updateUnreadMessage(messageNotifyPin));
  };

  const handlePinMessage = ({ chatID, messagePin, messageNotifyPin }) => {
    dispatch(pinMessage({ chatId: chatID, messId: messagePin.messageID }));
    dispatch(updateUnreadMessage(messageNotifyPin));
  };

  const handleJoinGroupChat = ({ chat }) => {
    socket.emit("register", user.userID);
    const formatConversation = {
      name: chat.nameChat,
      lastMessage: chat.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
      time: chat.listMessage?.[0]?.time || "Vừa xong",
      unread: 0,
      pinned: chat?.isPin || false,
      image: {
        uri:
          chat.avatar ||
          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain", // ← dùng avatar nhóm
      },
      coverImage: require("../../assets/img/UserProfile/user_profile_bgExample.jpg"),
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
      isDelete: chat?.isDelete || false, 
      isHidden: chat?.isHidden || false
    };
    dispatch(addNewConversation(formatConversation));
  };

  const handleUpdateBackground = async ({ chat }) => {
    dispatch(
      updateBackground({ chatID: chat.chatID, background: chat.background })
    );
  };

  const handleChangeAvatar = ({ chatID, chat }) => {
    console.log("🖼 Avatar nhóm đã cập nhật:", chatID);

    // Cập nhật lại danh sách chat
    //await getListChatUser(user.phone, dispatch);
    dispatch(updateAvatarGroup({ chatId: chatID, avatar: chat.avatar }));
  };

  const handleBeAddChat = async ({ chat, phoneSender }) => {
    socket.emit("register", user.userID);
    const newListMemberChat = [...chat.member, phoneSender.phone];
    const arrInfoMember = newListMemberChat.map((item) => {
      return axiosConfig().get(
        `/user-service/api/user/getDetailUserByPhone/${item}`
      );
    });

    try {
      const resultArrInfoMemberData = await Promise.all(arrInfoMember);

      const dataMember = resultArrInfoMemberData.map((res) => res.data.data);
      const formatDataMember = dataMember.map((item) => ({
        userID: item.userID,
        name: item.name,
        avatar: item.avatar,
        phone: item.phone,
      }));

      const formatConversation = {
        name: chat.nameChat,
        lastMessage:
          chat.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
        time: chat.listMessage?.[0]?.time || "Vừa xong",
        unread: 0,
        pinned: chat?.isPin || false,
        image: {
          uri:
            chat.avatar ||
            "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain", // ← dùng avatar nhóm
        },
        coverImage: require("../../assets/img/UserProfile/user_profile_bgExample.jpg"),
        autoUnread: false,
        isSender: true,
        userID: user.userID,
        chatID: chat.chatID,
        listMessage: [...(chat.listMessage || [])],
        currentUserPhone: user.phone,
        typeChat: chat?.typeChat,
        nameChat: chat.nameChat,
        member: [...formatDataMember],
        background: chat?.background,
        phoneLeader: chat?.phoneLeader,
        type: chat?.type,
        memberWaitApproval: chat?.memberWaitApproval || [],
        isDelete: chat?.isDelete || false,
        isHidden: chat?.isHidden || false
      };
      dispatch(addNewConversation(formatConversation));
    } catch (err) {
      console.log(err);
    }
  };

  const handleBeApprovedWaitingChat = ({ chat, userAdd }) => {
    dispatch(addMemberWating({ chatID: chat.chatID, phoneMemberAdd: userAdd }));
  };

  const handleBeRemoveFromChat = ({ chat, phoneSender }) => {
    dispatch(removeConversation({ chatID: chat.chatID }));
  };

  const handleUpdateNameConversation = async ({ chatID, chat }) => {
    console.log("📛 Tên nhóm đã đổi:", chatID, "→", chat.nameChat);

    // Gọi lại API để cập nhật chatList trong Redux
    //await getListChatUser(user.phone, dispatch);
    dispatch(updateNameGroup({ chatId: chatID, nameChat: chat.nameChat }));
  };

  const handleBeApprovedChat = async ({ chat, phoneSender }) => {
    const newListMemberChat = [...chat.member, phoneSender.phone];
    const arrInfoMember = newListMemberChat.map((item) => {
      return axiosConfig().get(
        `/user-service/api/user/getDetailUserByPhone/${item}`
      );
    });
    try {
      const resultArrInfoMemberData = await Promise.all(arrInfoMember);

      const dataMember = resultArrInfoMemberData.map((res) => res.data.data);
      const formatDataMember = dataMember.map((item) => ({
        userID: item.userID,
        name: item.name,
        avatar: item.avatar,
        phone: item.phone,
      }));

      const formatConversation = {
        name: chat.nameChat,
        lastMessage:
          chat.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
        time: chat.listMessage?.[0]?.time || "Vừa xong",
        unread: 0,
        pinned: chat?.isPin || false,
        image: {
          uri:
            chat.avatar ||
            "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain", // ← dùng avatar nhóm
        },
        coverImage: require("../../assets/img/UserProfile/user_profile_bgExample.jpg"),
        autoUnread: false,
        isSender: true,
        userID: user.userID,
        chatID: chat.chatID,
        listMessage: [...(chat.listMessage || [])],
        currentUserPhone: user.phone,
        typeChat: chat?.typeChat,
        nameChat: chat.nameChat,
        member: [...formatDataMember],
        background: chat?.background,
        phoneLeader: chat?.phoneLeader,
        type: chat?.type,
        memberWaitApproval: chat?.memberWaitApproval || [],
        isDelete: chat?.isDelete || false, 
        isHidden: chat?.isHidden || false,
      };
      dispatch(addNewConversation(formatConversation));
    } catch (err) {
      console.log(err);
    }
  };

  const handleDeleteChat = ({ chat }) => {
    if (chat.phoneLeader != user.phone)
      dispatch(removeConversation({ chatID: chat.chatID }));
  };

  const offAllSocket = () => {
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

  const socketListener = () => {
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
    socket.on(
      "you have been approved into the chat group",
      handleBeApprovedChat
    );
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

  // //init app
  useEffect(() => {
    (async () => {
      await initNotification(user, dispatch);
    })();
  }, []);

  // sort chatlist when focus again
  useFocusEffect(
    useCallback(() => {
      let chatListSort = [...store.getState().chatSlice.chatList].sort(
        (a, b) => {
          const timeA = new Date(a.listMessage?.[0]?.time || 0).getTime();
          const timeB = new Date(b.listMessage?.[0]?.time || 0).getTime();
          return timeB - timeA;
        }
      );
      const arrChatBePin = chatListSort
        .filter((i) => i.pinned == true && i.isHidden == false)
        .sort((a, b) => {
          const timeA = new Date(a.timeLastRead || 0).getTime();
          const timeB = new Date(b.timeLastRead || 0).getTime();         
          return timeB - timeA;
        });
      const arrChatNotPin = chatListSort.filter(
        (i) => i.pinned == false && i.isHidden == false
      );
      
      dispatch(
        sortChatList([...(arrChatBePin || []), ...(arrChatNotPin || [])])
      );
    }, [])
  );

  // init socket
  useFocusEffect(
    useCallback(() => {
      socketListener();

      return () => {
        // socket.off("friend request received");
        // socket.off("Your friend request is accepted");
        // socket.off("There's an incoming message");
        // socket.off("Your friend request is declined");
        // socket.off("Your friend request is cancel");
        // socket.off("Has message been pined");
        // socket.off("Message has been unpinned");
        // socket.off("you have joined the group");
        // socket.off("background chat has been updated");
        // socket.off("avatar has been updated");
        // socket.off("you have been added to the group chat");
        // socket.off("There are member waiting to be approval");
        // socket.off("you have been removed from the group");
        // socket.off("name chat has been updated");
        // socket.off("you have been approved into the chat group");
        console.log("off socket");
        offAllSocket();
      };
    }, [])
  );

  return (
    <TabNavigator.Navigator screenOptions={{ headerShown: false }}>
      <TabNavigator.Screen
        name="Tin nhắn"
        component={ChatList}
        options={{
          tabBarLabel: "Tin nhắn",
          tabBarIcon: ({ color }) => (
            <View style={{ alignItems: "center", position: "relative" }}>
              <AntDesign name="message1" color={color} size={23} />
              {notifyMessage > 0 && (
                <View
                  style={{
                    width: 25,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: "red", // màu chấm
                    position: "absolute",
                    top: -5,
                    right: -10,
                  }}
                >
                  <Text style={{ color: "white", textAlign: "center" }}>
                    {notifyMessage > 5 ? `5+` : notifyMessage}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />

      <TabNavigator.Screen
        name="Danh bạ"
        component={Contact}
        options={{
          tabBarLabel: "Danh bạ",
          tabBarIcon: ({ color }) => (
            <View style={{ alignItems: "center", position: "relative" }}>
              <AntDesign name="contacts" color={color} size={23} />
              {Number(countNotify) > 0 && (
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: "red", // màu chấm
                    position: "absolute",
                    top: 0,
                    right: 0,
                  }}
                />
              )}
            </View>
          ),
        }}
      />

      <TabNavigator.Screen
        name="Khám phá"
        component={Explore}
        options={{
          tabBarLabel: "Khám phá",
          tabBarIcon: ({ color }) => (
            <AntDesign name="appstore-o" color={color} size={22} />
          ),
        }}
      />

      <TabNavigator.Screen
        name="Nhật ký"
        component={TimeLine}
        options={{
          tabBarLabel: "Nhật ký",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="history" color={color} size={24} />
          ),
        }}
      />

      <TabNavigator.Screen
        name="Cá nhân"
        component={Profile}
        options={{
          tabBarLabel: "Cá nhân",
          tabBarIcon: ({ color }) => (
            <AntDesign name="user" color={color} size={23} />
          ),
        }}
      />
    </TabNavigator.Navigator>
  );
};

export default Tab;
