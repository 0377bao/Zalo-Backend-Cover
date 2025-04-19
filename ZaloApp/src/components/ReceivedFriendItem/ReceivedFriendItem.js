import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { useSocket } from "../../context/SocketProvider";
import axios from "axios";
import axiosConfig from "../../utilities/axios";
import { useDispatch, useSelector } from "react-redux";
import { removeReceive, removeRequest } from "../../redux/slice/FriendReducer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { decrease } from "../../redux/slice/NotifyAddFriendReducer";
import { getListChatUser } from "../../configs";

const ReceivedFriendItem = ({ item }) => {
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  // const [accepted, setAccepted] = useState(false);
  const [showRequest, setShowRequest] = useState(true);
  const [token, setToken] = useState({});
  const dispatch = useDispatch();

  const sendAcceptedFriend = async (accessToken, requestId) => {
    const res = await axiosConfig(accessToken).post(
      `/user-service/api/friend/acceptFriend/${user.userID}`,
      { requestId }
    );
    if (res.data.status == "OK") {
      // // phát sự kiện chấp nhận kết bạn lên socket
      socket.emit("accept friend request", {
        senderID: item.sender.userID,
        receiverID: user.userID,
      });
      socket.emit("register", user.userID);
      dispatch(decrease());
      Alert.alert("Thông báo", "Chấp nhận yêu cầu kết bạn thành công");
      // lấy danh sách list chat mới cho người nhận
      await getListChatUser(user.userID, dispatch);
    }
  };

  const sendDeclinedFriend = async (accessToken, requestId) => {
    const res = await axiosConfig(accessToken).post(
      `/user-service/api/friend/declineFriend/${user.userID}`,
      { requestId }
    );
    if (res.data.status == "OK") {
      dispatch(decrease());
      socket.emit("declined friend request", {
        senderID: user.userID,
        receiverID: item.sender.userID,
      });
      Alert.alert("Thông báo", "Huỷ yêu cầu kết bạn thành công");
    }
  };

  const handleAcceptedFriend = async (requestId) => {
    try {
      await sendAcceptedFriend(token.accessToken, requestId);
      setShowRequest((prev) => false);
      dispatch(removeReceive(requestId));
    } catch (err) {
      if (
        err.response.data.status == "ERR" &&
        err.response.data.message == "TokenExpired"
      ) {
        try {
          const res = await axiosConfig(token.freshToken).get(
            "user-service/api/account/refreshToken"
          );
          if (res.data.status == "OK") {
            // gửi lại accepted friend
            await sendAcceptedFriend(res.data.accessToken, requestId);
            setShowRequest((prev) => false);
            dispatch(removeReceive(requestId));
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
            Alert.alert("Thông báo", "Chấp nhận yêu cầu kết bạn thành công");
          }
        } catch (err) {
          Alert.alert("Thông báo", err.message);
          console.log(err.response);
        }
      } else {
        Alert.alert("Thông báo", "Kết bạn không thành công");
        console.log(err.response.data);
      }
    }
    // setAccepted((prev) => true);
  };
  const handleDeclineFriend = async (requestId) => {
    try {
      await sendDeclinedFriend(token.accessToken, requestId);
      setShowRequest((prev) => false);
      dispatch(removeReceive(requestId));
    } catch (err) {
      if (
        err.response.data.status == "ERR" &&
        err.response.data.message == "TokenExpired"
      ) {
        try {
          const res = await axiosConfig(token.refreshToken).get(
            "user-service/api/account/refreshToken"
          );
          if (res.data.status == "OK") {
            // gửi lại decline friend
            await sendDeclinedFriend(res.data.accessToken, requestId);
            setShowRequest((prev) => false);
            dispatch(removeReceive(requestId));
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
          Alert.alert("Thông báo", err.message);
          console.log(err.response);
        }
      } else {
        Alert.alert("Thông báo", "Huỷ yêu cầu kết bạn không thành công");
        console.log(err.response.data);
      }
    }
  };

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

  return (
    <>
      {showRequest == true && (
        <View style={styles.container}>
          <View style={{ marginVertical: 10 }}>
            <Text>
              {item.dateSend
                .toString()
                .split("T")[0]
                .split("-")
                .reverse()
                .join("-")}{" "}
              - {item.dateSend.toString().split("T")[1].slice(0, 5)}
            </Text>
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
                  uri: `${item.sender.avatar}`,
                }}
                style={{ width: "100%", height: "100%", borderRadius: 25 }}
              />
            </View>
            <View style={{ width: "80%" }}>
              <Text style={{ fontSize: 17, marginBottom: 5 }}>
                {item.sender.name}
              </Text>
              <Text style={{ fontSize: 15, color: "#757a7e" }}>
                Từ tìm kiếm số điện thoại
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
                <Text>
                  {" "}
                  Xin chào mình là {item.sender.name}. Đồng ý kết bạn với mình
                  nhé
                </Text>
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
                  onPress={() => handleDeclineFriend(item.requestId)}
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
                  onPress={() => handleAcceptedFriend(item.requestId)}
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
