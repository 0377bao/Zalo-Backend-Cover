import React, { useEffect, useState } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import Feather from "react-native-vector-icons/Feather";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  Image,
  TextInput,
  Switch,
  Alert,
} from "react-native";
import { useSocket } from "../../../context/SocketProvider";
import { useSelector } from "react-redux";
import axiosConfig from "../../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";


const RequestFriendOnChat = ({ navigation, route }) => {
  const { item } = route.params;
  
  const [isPrivate, setIsPrivate] = useState(false);
  const socket = useSocket();
  const userCurrent = useSelector((state) => state.userSlice.value);
  const [token, setToken] = useState({});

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
        console.log(user);
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  const [defaultMessage, setDefaultMessage] = useState(
    `Xin chào, mình là ${userCurrent.name}. Kết bạn với mình nhé?`
  );

  // send request friend
  const sendRequestFriend = async (accessToken) => {
    console.log(userCurrent.userID);
    console.log(item.userID);
    const res = await axiosConfig(accessToken).post(
      `/user-service/api/friend/requestFriend/${userCurrent.userID}`,
      { receiverID: item.userID }
    );
    if (res.data.status == "OK") {
      socket.emit("send friend request", {
        senderID: userCurrent.userID,
        receiverID: item.userID,
      });
      socket.on("friend request received", (sender) => {
        console.log(sender);
      });
      Alert.alert("Thông báo", "Gửi yêu cầu kết bạn thành công");
    }
  };

  // handle send request friend
  const handleRequestFriend = async () => {
    try {
      // thêm bạn bè
      await sendRequestFriend(token.accessToken);
    } catch (err) {
      if (
        err.response.data.status == "ERR" &&
        err.response.data.message == "TokenExpired"
      )
        try {
          const res = await axiosConfig(token.freshToken).get(
            "user-service/api/account/refreshToken"
          );
          if (res.data.status == "OK") {
            // gửi lại request friend
            await sendRequestFriend(res.data.accessToken);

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
            Alert.alert("Thông báo", "Gửi yêu cầu kết bạn thành công");
          }
        } catch (err) {
          Alert.alert("Thông báo", "Gửi yêu cầu kết bạn không thành công");
          console.log(err.message);
        }
    }
  };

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
            name="close"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Kết bạn</Text>
      </View>

      <View style={styles.userContainer}>
        <View style={styles.avatarContainer}>
          <Image
            source={{
              uri: `${item.avatar}`,
            }}
            style={{ width: 80, height: 80, borderRadius: 40 }}
          />
        </View>
        <View style={styles.nameContainer}>
          <Text style={{ fontSize: 18, fontWeight: "bold" }}>{item.name}</Text>
          <TouchableOpacity
            style={{ padding: 5, backgroundColor: "#ccc", borderRadius: 20 }}
          >
            <Feather name="edit-3" size={16} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.messageBox}>
        <TextInput
          multiline
          maxLength={150}
          value={defaultMessage}
          onChangeText={setDefaultMessage}
          style={styles.input}
        />
        <Text style={styles.charCount}>{defaultMessage.length}/150</Text>
      </View>

      {/* Privacy Switch */}
      <View style={styles.switchContainer}>
        <Text style={styles.switchText}>Chặn xem nhật ký của tôi</Text>
        <Switch value={isPrivate} onValueChange={setIsPrivate} />
      </View>

      {/* Send Request Button */}
      <TouchableOpacity style={styles.button} onPress={handleRequestFriend}>
        <Text style={styles.buttonText}>Gửi yêu cầu</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#gray",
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
  userContainer: {
    width: "100%",
    height: 100,
    paddingHorizontal: 10,
    flexDirection: "row",
    justifyContent: "fles-start",
    alignItems: "flex-start",
    gap: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ccc",
  },
  avatarContainer: {
    width: "30%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  nameContainer: {
    width: "70%",
    height: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  messageBox: {
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    minHeight: 80,
  },
  input: {
    fontSize: 16,
    lineHeight: 22,
  },
  charCount: {
    textAlign: "right",
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
    paddingHorizontal: 10,
  },
  switchText: {
    fontSize: 16,
  },
  button: {
    backgroundColor: "#00b2ff",
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
    width: "80%",
    alignSelf: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default RequestFriendOnChat;
