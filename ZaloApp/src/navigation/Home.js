import React from "react";
import { View, Text, StyleSheet, LogBox } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// ChatList flow
import { ChatList } from "../screens";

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

LogBox.ignoreAllLogs();

const Stack = createNativeStackNavigator();

const Home = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="ChatList"
        screenOptions={{
          headerShown: true,
        }}
      >
        <Stack.Screen name="Explore" component={Explore} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="ChangeAccount" component={ChangeAccount} />
        <Stack.Screen name="Contact" component={Contact} />
        <Stack.Screen name="RequestFriend" component={RequestFriend} />
        <Stack.Screen name="AddFriend" component={AddFriend} />
        <Stack.Screen name="ChatList" component={ChatList} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}


export default Home;

const style = StyleSheet.create({});
