// TransferAdminScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  Alert,
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSocket } from "../../../context/SocketProvider";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../../../utilities/axios";
import { getListChatUser } from "../../../configs";
import {
  addNewMessageInListMessageChatItem,
  switchLeaderGroup,
} from "../../../redux/slice/ChatReducer";

const TransferAdminScreen = ({ route, navigation }) => {
  const { item } = route.params;
  const currentAdminId = item.currentUserPhone;
  const currentLeaderInfo = item.member.find(
    (member) => member.phone === item.phoneLeader
  );
  const socket = useSocket();
  const dispatch = useDispatch();
  const [userParsed, setUserParsed] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const userData = await AsyncStorage.getItem("userCurrent");
        if (userData) {
          const parsedUserData = JSON.parse(userData);
          setUserParsed(parsedUserData);
        }
      } catch (error) {
        console.error("Error fetching user data from AsyncStorage:", error);
      }
    })();
  }, []);

  const handleConfirmTransfer = (newAdminId, newAdminName, newAdminPhone) => {
    Alert.alert(
      `Chuyển quyền trưởng nhóm cho ${newAdminName}?`,
      `${newAdminName} sẽ trở thành trưởng nhóm. Bạn sẽ trở thành một thành viên bình thường.`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Chuyển",
          style: styles.transferButtonText,
          onPress: () => handleTransferAdmin(newAdminPhone, newAdminName),
        },
      ],
      { cancelable: false }
    );
  };

  const handleTransferAdmin = async (newAdminPhone, newAdminName) => {
    try {
      if (socket) {
        socket.emit("switch permission leader", {
          phoneSender: item.phoneLeader,
          newPhoneLeader: newAdminPhone,
          chatID: item.chatID,
          userID: userParsed.userID,
          token: userParsed?.accessToken,
        });

        const messageHandler = async (data) => {
          if (
            data.type === "notify" &&
            data.content.includes("đã chuyển quyền nhóm trưởng cho") &&
            data.chatID === item.chatID &&
            data.phoneLeader?.phone === newAdminPhone
          ) {
            dispatch(
              addNewMessageInListMessageChatItem({
                ...data,
                isMessageRevoke: false,
                isPinned: false,
              })
            );
            dispatch(switchLeaderGroup({ phoneLeader: newAdminPhone, chatId: item.chatID }));
            socket.off("There's an incoming message", messageHandler);
            await getListChatUser(userParsed.phone, dispatch);
            navigation.replace("GroupSettingsScreen", {
              item: {
                ...item,
                phoneLeader: newAdminPhone,
              },
              transferred: true,
            });
          }
        };

        socket.on("There's an incoming message", messageHandler);
      } else {
        Alert.alert("Lỗi", "Không thể kết nối đến socket.");
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lấy thông tin người dùng.");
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
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Tùy chọn</Text>
      </View>
      <FlatList
        data={item.member}
        keyExtractor={(member) => member.userID.toString()}
        renderItem={({ item: member }) => {
          if (member.phone === item.phoneLeader) return null;
          return (
            <TouchableOpacity
              style={styles.item}
              onPress={() =>
                handleConfirmTransfer(member.userID, member.name, member.phone)
              }
            >
              <Image
                source={{ uri: member.avatar || "..." }}
                style={styles.avatar}
              />
              <Text style={styles.name}>{member.name}</Text>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={{ backgroundColor: "#fff" }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ddd",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  name: {
    fontSize: 16,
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

export default TransferAdminScreen;
