import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import AntDesign from "react-native-vector-icons/AntDesign";

const SettingMessage = ({ navigation, route }) => {
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Tin nhắn</Text>
      </View>
      <TouchableOpacity
        style={{
          width: "100%",
          height: 60,
          backgroundColor: "white",
          alignItems: "center",
          flexDirection: "row",
          paddingHorizontal: 17,
        }}
        onPress={() => navigation.navigate("MessageHidden")}
      >
        <Ionicons name="eye-off-sharp" size={20} color={"black"} />
        <Text
          style={{
            fontSize: 17,
            color: "black",
            fontWeight: "400",
            marginLeft: 20,
          }}
        >
          Danh sách tin nhắn ẩn
        </Text>
      </TouchableOpacity>
      <View style={{ height: 1, width: "100%", backgroundColor: "#ccc" }} />
    </View>
  );
};

export default SettingMessage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#faf9ff",
  },
  header: {
    backgroundColor: "#0099FF",
    padding: 10,
    paddingLeft: 15,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    gap: 12,
    flexDirection: "row",
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "500",
  },
});
