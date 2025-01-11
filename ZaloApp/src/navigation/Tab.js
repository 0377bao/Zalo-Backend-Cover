import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ChatList, Profile, Contact, Explore, TimeLine } from "../screens";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AntDesign from "react-native-vector-icons/AntDesign";

const TabNavigator = createBottomTabNavigator();

const Tab = () => {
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
            <AntDesign name="contacts" color={color} size={23} />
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
