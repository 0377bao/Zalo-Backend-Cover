import React from "react";
import { View, Text, StyleSheet, LogBox } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
// Explore Flow
import { Explore, TimeLine } from "../screens";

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
        initialRouteName="TimeLine"
        screenOptions={{
          headerShown: false,
        }}
      >
        {/* <Stack.Screen name="Explore" component={Explore} /> */}
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="ChangeAccount" component={ChangeAccount} />
        <Stack.Screen name="Contact" component={Contact} />
        <Stack.Screen name="RequestFriend" component={RequestFriend} />
        <Stack.Screen name="AddFriend" component={AddFriend} />
        <Stack.Screen name="TimeLine" component={TimeLine} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Home;

const style = StyleSheet.create({});
