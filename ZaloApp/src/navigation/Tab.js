import React, { useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ChatList, Profile, Contact, Explore, TimeLine } from "../screens";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { useDispatch, useSelector } from "react-redux";

import { Text, View } from "react-native";
import { socketListener, initNotification, getListChatUser } from "../configs";
import { useSocket } from "../context/SocketProvider";
import store from "../redux/store";

const TabNavigator = createBottomTabNavigator();

const Tab = ({ navigation }) => {
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  const notifyMessage = useSelector((state) => state.chatSlice.notifyMessage);

  const countNotify = useSelector((state) => state.notifySlice.value.count);
  const dispatch = useDispatch();

  // //init app
  useEffect(() => {
    (async () => {
      await Promise.all([
        initNotification(user, dispatch),
        socketListener(socket, user, dispatch, navigation),
      ]);
    })();
    return () => {
      socket.off("friend request received");
      socket.off("Your friend request is accepted");
      socket.off("There's an incoming message");
      socket.off("Your friend request is declined");
      socket.off("Your friend request is cancel");
      socket.off("Has message been pined");
      socket.off("Message has been unpinned");
      socket.off("you have joined the group");
      socket.off("background chat has been updated");
      socket.off("avatar has been updated");
      socket.off("you have been added to the group chat");
      socket.off("There are member waiting to be approval");
      socket.off("you have been removed from the group");
      socket.off("name chat has been updated");
      socket.off("you have been approved into the chat group");
    };
  }, []);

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
