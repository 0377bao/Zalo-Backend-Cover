import React from "react";
import { View, Text, StyleSheet, LogBox } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// ChatList flow
import { ChatList, StoryDetail } from "../screens";

// Explore Flow
import { Explore, TimeLine } from "../screens";

// Profile Flow
import {
  Profile,
  ChangeAccount,
  Contact,
  RequestFriend,
  AddFriend,
  PostDetail,
  Post,
} from "../screens";

// Tab
import Tab from "./Tab";

LogBox.ignoreAllLogs();

const Stack = createNativeStackNavigator();

const Home = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Tab"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Tab" component={Tab} />
        <Stack.Screen name="ChatList" component={ChatList} />
        <Stack.Screen name="Contact" component={Contact} />
        <Stack.Screen name="Explore" component={Explore} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="ChangeAccount" component={ChangeAccount} />
        <Stack.Screen name="RequestFriend" component={RequestFriend} />
        <Stack.Screen name="AddFriend" component={AddFriend} />
        <Stack.Screen name="TimeLine" component={TimeLine} />
        <Stack.Screen name="StoryDetail" component={StoryDetail} />
        <Stack.Screen name="PostDetail" component={PostDetail} />
        <Stack.Screen name="Post" component={Post} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Home;

const style = StyleSheet.create({});
