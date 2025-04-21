import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
} from "react-native";
import { useSelector } from "react-redux";
import ModalReplyMessage from "../ModalReplyMessage/ModalReplyMessage";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Checkbox from "expo-checkbox";

export default function ModalTransferMessage({
  userId,
  selectedMessage,
  visible,
  onCloseModal,
  handleSendMessage,
}) {
  const [arrSelectedId, setArrSelectedId] = useState([]);
  const [message, setMessage] = useState("");

  const chatList = useSelector((state) => state.chatSlice.chatList);

  const renderItem = ({ item }) => {
    console.log("chat item", item);
    const isSelected =
      arrSelectedId != null ? arrSelectedId.includes(item.chatID) : false;

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => {
          if (isSelected) {
            setArrSelectedId((prev) =>
              prev.filter((itemId) => itemId !== item.chatID)
            );
          } else {
            setArrSelectedId((prev) => [...prev, item.chatID]);
          }
        }}
      >
        <View style={styles.radioCircle}>
          <Checkbox style={styles.radioCircle} value={isSelected} />
        </View>
        <Image source={{ uri: item.image.uri }} style={styles.avatar} />
        <Text style={styles.name}>{item.name}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableWithoutFeedback onPress={onCloseModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.title}>Trò chuyện gần đây</Text>
            <FlatList
              data={chatList}
              keyExtractor={(item) => item.chatID}
              renderItem={renderItem}
              showsVerticalScrollIndicator={true}
              style={{ marginBottom: 10 }}
              contentContainerStyle={{
                paddingBottom: 100,
              }}
            />
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                position: "relative",
                alignItems: "center",
              }}
            >
              <ModalReplyMessage
                item={selectedMessage}
                otherStyle={{ left: 0, top: -77 }}
              />
              <TextInput
                placeholder="Nhập tin nhắn..."
                value={message}
                onChangeText={(text) => setMessage(text)}
                style={styles.input}
              />
              <TouchableOpacity
                onPress={() =>
                  handleSendMessage(message, arrSelectedId, selectedMessage)
                }
              >
                <MaterialCommunityIcons name="send" size={22} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 12,
    maxHeight: "85%",
    position: "relative",
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 12,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#999",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    borderRadius: 5,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginLeft: 15,
    backgroundColor: "#eee",
  },
  name: {
    fontSize: 15,
    marginLeft: 15,
  },
  moreBtn: {
    marginTop: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  moreText: {
    color: "#2196F3",
    fontWeight: "bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    width: "85%",
  },
});
