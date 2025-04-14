import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ChatList, Profile, Contact, Explore, TimeLine } from "../screens";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { useSocket } from "../context/SocketProvider";
import { useDispatch, useSelector } from "react-redux";
import {
  increase,
  decrease,
  addFriendAccepted,
  removeFriendAccepted,
} from "../redux/slice/NotifyAddFriendReducer";
import { View } from "react-native";

const TabNavigator = createBottomTabNavigator();

const Tab = () => {
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  console.log(`user ${user.userID}` + ` socket id: ${socket.id}`);

  const countNotify = useSelector((state) => state.notifySlice.value.count);
  const dispatch = useDispatch();

  console.log(
    useSelector((state) => state.notifySlice.value.arrAcceptedFriend)
  );

  // lắng nghe sự kiện nhận yêu cầu kết bạn phía người nhận
  socket.on("friend request received", (sender) => {
    console.log(user.userID + " received sender request", sender);
    dispatch(increase());
  });

  // lắng nghe sự kiện khi yêu cầu kết bạn được chấp nhận
  socket.on("Your friend request is accepted", (receiver) => {
    console.log(user.userID + "send request be receiver accepted", receiver);
    socket.emit("register", user.userID);
    dispatch(decrease());
    dispatch(addFriendAccepted(receiver.receiver));
  });

  // lắng nghe sự kiện từ chối kết bạn của người gửi
  socket.on("Your friend request is declined", (receiver) => {
    console.log(user.userID + "sender request be removed to", receiver);
    dispatch(decrease());
    dispatch(removeFriendAccepted(receiver.receiver.userID));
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
