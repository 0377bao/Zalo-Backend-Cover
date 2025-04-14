import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

const NotifyAcceptedFriendItem = ({ item }) => {
  return (
    <View style={styles.container}>
      <View
        style={{
          width: "30%",
          height: 80,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={{
            uri: `${item.avatar}`,
          }}
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            borderWidth: 1,
            borderColor: "#ccc",
          }}
          resizeMode="cover"
        />
      </View>
      <View style={{ width: "70%", paddingLeft: 10 }}>
        <Text style={{ fontSize: 18, fontWeight: "500", color: "black" }}>
          {item.name}
        </Text>
        <Text style={{ fontSize: 16, fontWeight: "400", color: "#7f888d" }}>
          Vừa trở thành bạn bè với bạn
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 50,
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#e7e7e7e7",
  },
});

export default NotifyAcceptedFriendItem;
