import React from "react";
import { View, Text, StyleSheet, LogBox, Platform } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// ChatList flow
import { Calling, Chat, UpdateAccount } from "../screens";
import { ChatList, StoryDetail } from "../screens";

// Explore Flow
import { Explore, TimeLine } from "../screens";

// Profile Flow
import {
  Profile,
  ChangeAccount,
  Contact,
  RequestFriendContact,
  AddFriendContact,
  PostDetail,
  Post,
  UserProfile,
  OtherUserProfile,
  OtherUserSetting,
  UserProfileSetting,
  Notification,
  Register,
  VerifyAccount,
  OnBoarding,
  WelcomeCarousel,
  Login,
  CreateGroup,
  QRScanScreen,
  ConfirmQRScan,
  Setting,
  AccountAndSecurity,
  ViewProfile,
  EditProfile,
  ForgotPassword,
  UpdatePassword,
  ChangePassword,
  BaseProfile,
  RequestFriendOnChat,
  GroupSettingsScreen,
  ListMember,
  TransferAdminScreen,
  Approve,
  AddMember,
  SingleSettingScreen,
  SettingMessage,
  MessageHidden
} from "../screens";

// Tab
import Tab from "./Tab";

LogBox.ignoreAllLogs();

const Stack = createNativeStackNavigator();

const Home = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="OnBoarding"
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
        <Stack.Screen
          name="RequestFriendContact"
          component={RequestFriendContact}
        />
        <Stack.Screen name="AddFriendContact" component={AddFriendContact} />
        <Stack.Screen
          name="Chat"
          component={Chat}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="TimeLine" component={TimeLine} />
        <Stack.Screen name="StoryDetail" component={StoryDetail} />
        <Stack.Screen name="PostDetail" component={PostDetail} />
        <Stack.Screen name="Post" component={Post} />
        <Stack.Screen name="UserProfile" component={UserProfile} />
        <Stack.Screen name="OtherUserProfile" component={OtherUserProfile} />
        <Stack.Screen name="OtherUserSetting" component={OtherUserSetting} />
        <Stack.Screen
          name="UserProfileSetting"
          component={UserProfileSetting}
        />
        <Stack.Screen
          name="Notification"
          component={Notification}
          options={{
            animation: "slide_from_right",
            gestureEnabled: Platform.OS === "ios" ? true : false,
          }}
        />
        <Stack.Screen name="Calling" component={Calling} />
        <Stack.Screen name="Register" component={Register} />
        <Stack.Screen name="VerifyAccount" component={VerifyAccount} />
        <Stack.Screen name="UpdateAccount" component={UpdateAccount} />
        <Stack.Screen name="OnBoarding" component={OnBoarding} />
        <Stack.Screen name="WelcomeCarousel" component={WelcomeCarousel} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="CreateGroup" component={CreateGroup} />
        <Stack.Screen
          name="QRScanScreen"
          component={QRScanScreen}
          options={{
            animation: "slide_from_bottom",
          }}
        />
        <Stack.Screen
          name="ConfirmQRScan"
          component={ConfirmQRScan}
        ></Stack.Screen>
        <Stack.Screen name="Setting" component={Setting} />
        <Stack.Screen
          name="AccountAndSecurity"
          component={AccountAndSecurity}
        />
        <Stack.Screen name="ViewProfile" component={ViewProfile} />
        <Stack.Screen name="EditProfile" component={EditProfile} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name="UpdatePassword" component={UpdatePassword} />
        <Stack.Screen name="ChangePassword" component={ChangePassword} />
        <Stack.Screen name="BaseProfile" component={BaseProfile} />
        <Stack.Screen
          name="RequestFriendOnChat"
          component={RequestFriendOnChat}
          options={{
            animation: "slide_from_bottom",
          }}
        />
        <Stack.Screen
          name="GroupSettingsScreen"
          component={GroupSettingsScreen}
          // options={{
          //   animation: "slide_from_bottom",
          // }}
        />
        <Stack.Screen name="ListMember" component={ListMember} />
        <Stack.Screen
          name="TransferAdminScreen"
          component={TransferAdminScreen}
        />
        <Stack.Screen name="Approve" component={Approve} />
        <Stack.Screen name="AddMember" component={AddMember} />
        <Stack.Screen
          name="SingleSettingScreen"
          component={SingleSettingScreen}
          // options={{
          //   animation: "slide_from_bottom",
          // }}
        />
        <Stack.Screen name="SettingMessage" component={SettingMessage} />
        <Stack.Screen name="MessageHidden" component={MessageHidden} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Home;

const style = StyleSheet.create({});
