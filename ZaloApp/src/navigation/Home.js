import React from "react";
import { View, Text, StyleSheet, LogBox } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
// Explore Flow
import { Explore } from "../screens";

// Profile Flow
import { Profile, ChangeAccount } from "../screens";


LogBox.ignoreAllLogs();

const Stack = createNativeStackNavigator();

const Home = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator>
                {/* <Stack.Screen name="Explore" component={Explore} /> */}
                <Stack.Screen name="Profile" component={Profile} />
                <Stack.Screen name="ChangeAccount" component={ChangeAccount} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default Home;

const style = StyleSheet.create({

});