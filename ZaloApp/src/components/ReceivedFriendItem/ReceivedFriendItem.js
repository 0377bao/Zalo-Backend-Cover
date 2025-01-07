import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";

const ReceivedFriendItem = ({
  item = {
    avatar:
      "https://inkythuatso.com/uploads/thumbnails/800/2023/03/1-hinh-anh-ngay-moi-hanh-phuc-sieu-cute-inkythuatso-09-13-35-50.jpg",
    name: "Hương Khai Minh",
    time: "1 ngày trước",
    message: "Xin chào, mình là Hương Khai Minh. Mình có số điện thoại của bạn",
    date: "Tháng 1, 2025",
  },
}) => {
  const [accepted, setAccepted] = useState(false);
  const [showRequest, setShowRequest] = useState(true);
  const handleAcceptedFriend = () => {
    setAccepted(true);
    setShowRequest(false);
  };
  const handleDeclineFriend = () => {
    setAccepted(false);
    setShowRequest(false);
  };
  return (
    <>
      {showRequest == true && (
        <View style={styles.container}>
          <View style={{ marginVertical: 10 }}>
            <Text>{item.date}</Text>
          </View>
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <View style={{ width: 50, height: 50, borderRadius: 25 }}>
              <Image
                source={{
                  uri: `${item.avatar}`,
                }}
                style={{ width: "100%", height: "100%", borderRadius: 25 }}
              />
            </View>
            <View style={{ width: "80%" }}>
              <Text style={{ fontSize: 17, marginBottom: 5 }}>{item.name}</Text>
              <Text style={{ fontSize: 15, color: "#757a7e" }}>
                {item.time} - Từ tìm kiếm số điện thoại
              </Text>
              <View
                style={{
                  borderColor: "#ccc",
                  borderWidth: 1,
                  borderRadius: 5,
                  padding: 10,
                  marginVertical: 10,
                }}
              >
                <Text>{item.message}</Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  width: "100%",
                  gap: 25,
                  marginTop: 5,
                }}
              >
                <TouchableOpacity
                  style={[
                    styles.buttonStyle,
                    {
                      backgroundColor: "#f4f3f8",
                    },
                  ]}
                  onPress={() => handleDeclineFriend()}
                >
                  <Text style={{ fontSize: 15 }}>Từ chối</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.buttonStyle,
                    {
                      backgroundColor: "#ebf5ff",
                    },
                  ]}
                  onPress={() => handleAcceptedFriend()}
                >
                  <Text style={{ fontSize: 15, color: "#258bf0" }}>Đồng ý</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: 220,
    paddingHorizontal: 15,
  },
  buttonStyle: {
    width: 120,
    height: 35,
    backgroundColor: "gray",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ReceivedFriendItem;
