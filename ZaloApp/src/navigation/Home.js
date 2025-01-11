import React from "react";
import { View, Text, StyleSheet, LogBox } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// ChatList flow
import { ChatList } from "../screens";
import { Chat } from "../screens";

// Explore Flow
import { Explore } from "../screens";

// Profile Flow
import {
  Profile,
  ChangeAccount,
  Contact,
  RequestFriend,
  AddFriend,
} from "../screens";

import Tab from '../navigation/Tab';

LogBox.ignoreAllLogs();

const Stack = createNativeStackNavigator();

const Home = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Tab"
        screenOptions={{
          headerShown: true,
        }}
      >
        <Stack.Screen name="Tab" component={Tab} />
        <Stack.Screen name="ChangeAccount" component={ChangeAccount} />
        <Stack.Screen name="RequestFriend" component={RequestFriend} />
        <Stack.Screen name="AddFriend" component={AddFriend} />
        <Stack.Screen name="Chat" component={Chat} options={{headerShown: false}}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}


export default Home;

const style = StyleSheet.create({});
