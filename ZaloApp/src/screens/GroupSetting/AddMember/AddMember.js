import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  Dimensions,
  Platform,
} from "react-native";
import { useSocket } from "../../../context/SocketProvider";
import { useDispatch, useSelector } from "react-redux";
import {
  addMemberToGroup,
  addMemberWating,
  initChatItem,
  addNewMessageInListMessageChatItem,
} from "../../../redux/slice/ChatReducer";
import axiosConfig from "../../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AntDesign from "react-native-vector-icons/AntDesign";

export default function AddMember({ navigation, route }) {
  const chat = useSelector((state) => state.chatSlice.chatItem);
  const [selectedPhones, setSelectedPhones] = useState([]);
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  const [listFriend, setListFriend] = useState([]);
  const [token, setToken] = useState("");
  const dispatch = useDispatch();
  const phoneMemberArr = chat.member.map((item) => item.phone);

  useEffect(() => {
    (async () => {
      try {
        const res = await axiosConfig().get(
          `/user-service/api/friend/getFriends/${user.userID}`
        );
        const userJson = await AsyncStorage.getItem("userCurrent");
        const userJsonParse = JSON.parse(userJson);
        if (userJsonParse) setToken(userJsonParse);
        if (res.data.status == "OK") {
          const listFriendBeAccepted =
            res.data.friends.filter(
              (item) => !phoneMemberArr.includes(item.phone)
            ) || [];
          setListFriend(listFriendBeAccepted);
        }
      } catch (err) {
        console.log("Lỗi lấy danh sách bạn bè", err);
      }
    })();
  }, []);

  useEffect(() => {
    socket.on("There's an incoming message", handleAddNewNotify);
    return () => {
      socket.off("There's an incoming message", handleAddNewNotify);
    };
  }, []);

  const handleAddNewNotify = (message) => {
    console.log("----nghe message remove memeber", message);
    dispatch(
      addNewMessageInListMessageChatItem({
        ...message,
        isMessageRevoke: false,
        isPinned: false,
      })
    );
  };

  const toggleSelect = (phone) => {
    setSelectedPhones((prev) =>
      prev.includes(phone) ? prev.filter((i) => i !== phone) : [...prev, phone]
    );
  };

  const handleAddMembers = () => {
    selectedPhones.forEach((phoneMember) => {
      socket.emit("add member to group chat", {
        phoneSender: user.phone,
        chatID: chat.chatID,
        phoneMemberAdd: phoneMember,
        userID: user.userID,
        token: token.accessToken,
      });

      if (
        chat.type == "public" ||
        (chat.type == "private" && chat.phoneLeader == user.phone)
      ) {
        dispatch(
          addMemberToGroup({
            chatID: chat.chatID,
            phoneMemberAdd: listFriend.find(
              (item) => item.phone == phoneMember
            ),
          })
        );
        alert(`Đã thêm ${selectedPhones.length} thành viên vào nhóm!`);
      } else {
        socket.on(
          "There are member waiting to be approval",
          ({ chat, userAdd }) => {
            dispatch(
              addMemberWating({ chatID: chat.chatID, phoneMemberAdd: userAdd })
            );
          }
        );
        alert(
          `Đang chờ phê duyệt ${selectedPhones.length} thành viên vào nhóm!`
        );
      }
    });

    let listFriendUpdate = [];
    listFriend.forEach((item) => {
      if (!selectedPhones.includes(item.phone)) {
        listFriendUpdate.push(item);
      }
    });

    setSelectedPhones([]);
    setListFriend([...listFriendUpdate]);
    // reset mảng sau khi add
  };

  const renderItem = ({ item }) => {
    const selected = selectedPhones.includes(item.phone);
    return (
      <TouchableOpacity
        onPress={() => toggleSelect(item.phone)}
        style={styles.itemContainer}
      >
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <Text style={styles.name}>{item.name}</Text>
        <View style={styles.radioCircle}>
          {selected && <View style={styles.radioDot} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.modalContainer}>
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack("")}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Thêm thành viên</Text>
      </View>

      <FlatList
        data={listFriend}
        renderItem={renderItem}
        keyExtractor={(item, index) => index}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.addButton,
            selectedPhones.length === 0 && styles.disabledButton,
          ]}
          disabled={selectedPhones.length === 0}
          onPress={handleAddMembers}
        >
          <Text style={styles.addButtonText}>
            Thêm thành viên ({selectedPhones.length})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const { height } = Dimensions.get("window");

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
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
  closeText: { color: "#007AFF", fontSize: 16 },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
  },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  name: { fontSize: 15, flex: 1 },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#00AEEF",
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#00AEEF",
  },
  buttonContainer: {
    position: "absolute",
    bottom: 20,
    width: "100%",
    alignItems: "center",
  },
  addButton: {
    backgroundColor: "#00AEEF",
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 24,
  },
  disabledButton: { backgroundColor: "#ccc" },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
