import React from "react";
import { View, Text, StyleSheet, LogBox } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Explore } from "../screens";
import { Profile } from "../screens";

LogBox.ignoreAllLogs();

const Stack = createNativeStackNavigator();

const Home = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator>
                <Stack.Screen name="Explore" component={Explore} />
                {/* <Stack.Screen name="Profile" component={Profile} /> */}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default Home;

const style = StyleSheet.create({

});