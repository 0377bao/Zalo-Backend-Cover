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
import { useDispatch, useSelector } from "react-redux";
import { useSocket } from "../../context/SocketProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { removeRequest } from "../../redux/slice/FriendReducer";

const RequestFriendItem = ({ item }) => {
  const userCurrent = useSelector((state) => state.userSlice.value);
  const [token, setToken] = useState({});
  const socket = useSocket();
  const dispatch = useDispatch();
  const requestList = useSelector(
    (state) => state.friendSlice.value.requestList
  );
  console.log(requestList);
  console.log(item.requestId);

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

  const sendCancelRequestFriend = async (accessToken, userId) => {
    const res = await axiosConfig(accessToken).post(
      `/user-service/api/friend/cancleFriend/${userId}`,
      {
        requestId: item.requestId,
      }
    );
    if (res.data.status == "OK") {
      console.log(res.data);
      Alert.alert("Thông báo", "Huỷ yêu cầu kết bạn thành công");
      socket.emit("cancel friend request", {
        senderID: userCurrent.userID,
        receiverID: item.receiver.userID,
      });
      dispatch(removeRequest(item.requestId));
    }
  };

  const handleRemoveRequestFriend = async () => {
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
  };

  return (
    <View style={styles.container}>
      <View style={{ width: 50, height: 50, borderRadius: 25 }}>
        <Image
          source={{
            uri: `${item.receiver.avatar}`,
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
          <Text style={{ fontSize: 17 }}>{item.receiver.name}</Text>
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
          onPress={handleRemoveRequestFriend}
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
