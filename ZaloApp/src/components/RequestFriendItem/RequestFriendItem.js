import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";

const RequestFriendItem = ({
  item = {
    avatar:
      "https://inkythuatso.com/uploads/thumbnails/800/2023/03/1-hinh-anh-ngay-moi-hanh-phuc-sieu-cute-inkythuatso-09-13-35-50.jpg",
    name: "Trần Ngọc Phát",
  },
}) => {
  return (
    <View style={styles.container}>
      <View style={{ width: 50, height: 50, borderRadius: 25 }}>
        <Image
          source={{
            uri: `${item.avatar}`,
          }}
          style={{ width: "100%", height: "100%", borderRadius: 25 }}
        />
      </View>
      <View
        style={{
          width: "80%",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text style={{ fontSize: 17 }}>{item.name}</Text>
          <Text style={{ color: "#aaa", fontSize: 15 }}>Có thể bạn quen</Text>
        </View>
        <TouchableOpacity
          style={{
            width: 90,
            height: 30,
            borderRadius: 20,
            backgroundColor: "#f4f3f8",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "black", textAlign: "center" }}>Thu hồi</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 80,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 15,
  },
});

export default RequestFriendItem;
