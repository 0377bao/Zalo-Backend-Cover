import React, { useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ChatList, Profile, Contact, Explore, TimeLine } from "../screens";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { useDispatch, useSelector } from "react-redux";

import { View } from "react-native";
import { socketListener, initNotification, getListChatUser } from "../configs";
import { useSocket } from "../context/SocketProvider";

const TabNavigator = createBottomTabNavigator();

const Tab = () => {
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  console.log(`user ${user.userID}` + ` socket id: ${socket.id}`);

  const countNotify = useSelector((state) => state.notifySlice.value.count);
  const dispatch = useDispatch();

  // //init app
  useEffect(() => {
    (async () => {
      await Promise.all([
        socketListener(socket, user, dispatch),
        initNotification(user, dispatch),
        getListChatUser(user.phone, dispatch),
      ]);
    })();
  }, []);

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
    await getListChatUser(user.phone);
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

  return (
    <TabNavigator.Navigator screenOptions={{ headerShown: false }}>
      <TabNavigator.Screen
        name="Tin nhắn"
        component={ChatList}
        options={{
          tabBarLabel: "Tin nhắn",
          tabBarIcon: ({ color }) => (
            <AntDesign name="message1" color={color} size={23} />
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
