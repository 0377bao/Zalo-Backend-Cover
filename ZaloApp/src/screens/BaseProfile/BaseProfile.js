import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  Pressable,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import AntDesign from "react-native-vector-icons/AntDesign";
import axiosConfig from "../../utilities/axios";
import { useSelector } from "react-redux";
import { useSocket } from "../../context/SocketProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BaseProfile = ({ navigation, route }) => {
  const socket = useSocket();
  const [messageBtn, setMessageBtn] = useState("Gửi lời mời kết bạn");
  const userCurrent = useSelector((state) => state.userSlice.value);
  const [infoRequest, setInfoRequest] = useState({});
  const [statusFriend, setStatusFriend] = useState("");

  const [token, setToken] = useState({});
  const { item } = route?.params;

  // lấy thông tin user
  useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem("userCurrent");
        const user = JSON.parse(userJson);
        setToken({
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
        });
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  // kiểm tra xem đã gửi lời mời chưa
  useEffect(() => {
    (async () => {
      try {
        console.log(userCurrent.userID);
        console.log(item.userID);
        const res = await axiosConfig().get(
          `/user-service/api/friend/getRequestBySenderAndReceiver?user1=${userCurrent.userID}&user2=${item.userID}`
        );

        if (res.data.status == "OK") {
          setInfoRequest(res.data.request);
          if (res.data.request.status == "accepted") {
            setStatusFriend("Bạn bè");
            setMessageBtn("Huỷ kết bạn");
          } else if (res.data.request.status == "pending") {
            setStatusFriend("");
            setMessageBtn("Huỷ lời mời kết bạn");
          } else {
            setStatusFriend("");
            setMessageBtn("Gửi lời mời kết bạn");
          }
        }
      } catch (err) {
        Alert.alert("Thông báo", err.response);
        console.log(err);
      }
    })();
  }, []);

  const sendCancelRequestFriend = async (accessToken, userId) => {
    const res = await axiosConfig(accessToken).post(
      `/user-service/api/friend/cancleFriend/${userId}`,
      {
        requestId: infoRequest.id,
      }
    );
    if (res.data.status == "OK") {
      setMessageBtn("Gửi lời mời kết bạn");
      setStatusFriend("");
      socket.emit("cancel friend request", {
        senderID: userCurrent.userID,
        receiverID: item.userID,
      });
      Alert.alert("Thông báo", "Huỷ yêu cầu kết bạn thành công");
    }
  };

  const handleEventBtn = async () => {
    if (messageBtn == "Gửi lời mời kết bạn")
      navigation.navigate("RequestFriendOnChat", { item });
    else if (
      messageBtn == "Huỷ lời mời kết bạn" ||
      messageBtn == "Huỷ kết bạn"
    ) {
      try {
        await sendCancelRequestFriend(token.accessToken, userCurrent.userID);
      } catch (err) {
        if (
          err.response.data.status == "ERR" &&
          err.response.data.message == "TokenExpired"
        )
          try {
            const res = await axiosConfig(token.refreshToken).get(
              "user-service/api/account/refreshToken"
            );
            if (res.data.status == "OK") {
              // gửi lại request friend
              await sendCancelRequestFriend(
                res.data.accessToken,
                userCurrent.userID
              );

              // lưu lại access token mới cho user
              const userJson = await AsyncStorage.getItem("userCurrent");
              const user = JSON.parse(userJson);
              const updateUser = {
                ...user,
                accessToken: res.data.accessToken,
                refreshToken: res.data.refreshToken,
              };
              await AsyncStorage.setItem(
                "userCurrent",
                JSON.stringify(updateUser)
              );
              Alert.alert("Thông báo", "Huỷ yêu cầu kết bạn thành công");
            }
          } catch (err) {
            Alert.alert("Thông báo", "Huỷ yêu cầu kết bạn không thành công");
            console.log(err.message);
          }
        console.log(err);
      }
    }
  };

  return (
    <View style={styles.container}>
      {/** header */}
      <View style={styles.header}>
        <Image
          source={{
            uri:
              item.background != null
                ? `${item.background}`
                : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhvrFmJQjUrw9g4pNvkq4JWmLElgNjnAafNA&s",
          }}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <View style={styles.option_header}>
          <View style={styles.left_option_header}>
            <Pressable
              style={styles.button}
              onPress={() => navigation.goBack("")}
            >
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </Pressable>
          </View>
          <View style={styles.right_option_header}>
            {/* <Pressable style={styles.button}>
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </Pressable>
            <Pressable style={styles.button}>
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </Pressable> */}
            <Pressable style={styles.button}>
              <FontAwesome6Icon name="ellipsis" size={20} color={"white"} />
            </Pressable>
          </View>
        </View>
      </View>
      <View style={styles.avatar}>
        <Image
          source={{
            uri:
              item.avatar != null
                ? `${item.avatar}`
                : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhvrFmJQjUrw9g4pNvkq4JWmLElgNjnAafNA&s",
          }}
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            borderWidth: 2,
            borderColor: "#e7e7e7",
            objectFit: "cover",
          }}
        />
      </View>
      <View style={styles.content}>
        {/** thanh chắn view nội dung không bị che khuất */}
        <View style={{ height: 50, width: "100%" }} />
        <View style={styles.description}>
          <Text style={{ fontSize: 18, fontWeight: "bold", marginVertical: 8 }}>
            {item.name}
          </Text>
          <Text
            style={{
              fontSize: 16,
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            {item.bio != null
              ? item.bio
              : `Tự tin và chiến thắng, Tự tin và chiến thắng, Tự tin và chiến thắng`}
          </Text>
        </View>
        {statusFriend && (
          <View style={{ width: "100%", height: 40 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "500",
                color: "#333",
                textAlign: "center",
                textDecorationLine: "underline",
              }}
            >
              Trạng thái: {statusFriend}
            </Text>
          </View>
        )}
        <View style={styles.option_content}>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              width: 120,
              height: 40,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              backgroundColor: "white",
            }}
          >
            <AntDesign name="message1" size={18} />
            <Text style={{ color: "black", fontSize: 16, textAlign: "center" }}>
              Nhắn tin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              width: 200,
              height: 40,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#0069ff",
            }}
            onPress={handleEventBtn}
          >
            <FontAwesome6Icon name="user-plus" size={18} color={"white"} />
            <Text style={{ color: "white", fontSize: 16, textAlign: "center" }}>
              {messageBtn}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    position: "relative",
  },
  header: {
    flex: 1,
    position: "relative",
  },
  content: {
    flex: 2,
  },
  option_header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: Platform.OS == "ios" ? 80 : 45,
    paddingHorizontal: 5,
    flexDirection: "row",
    alignItems: Platform.OS == "ios" ? "flex-end" : "center",
    justifyContent: "space-between",
  },
  right_option_header: {
    width: "30%",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
  },
  left_option_header: {
    width: "60%",
  },
  avatar: {
    position: "absolute",
    top: "25%",
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  button: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  option_content: {
    width: "100%",
    alignItems: "center",
    justifyContent: "space-around",
    flexDirection: "row",
  },
  description: {
    minHeight: 60,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
});

export default BaseProfile;
