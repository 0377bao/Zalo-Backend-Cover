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
} from "react-native";
import { useSocket } from "../../../context/SocketProvider";
import { useDispatch, useSelector } from "react-redux";
import {
  addMemberToGroup,
  addMemberWating,
  initChatItem,
  addNewMessageInListMessageChatItem,
} from "../../../redux/slice/ChatReducer";

export default function ModalAddFriendMember({
  visible,
  onClose,
  listFriend,
  chat,
  token,
}) {
  const [selectedPhones, setSelectedPhones] = useState([]);
  const socket = useSocket();
  const user = useSelector((state) => state.userSlice.value);
  const dispatch = useDispatch();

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
        token: token,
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

    setSelectedPhones([]); // reset mảng sau khi add
    onClose(); // đóng modal sau khi thêm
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
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.modalBackground}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Thêm thành viên</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeText}>Đóng</Text>
            </TouchableOpacity>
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
      </SafeAreaView>
    </Modal>
  );
}

const { height } = Dimensions.get("window");

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    height: height * 0.85,
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
  },
  headerText: { fontSize: 18, fontWeight: "bold" },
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
