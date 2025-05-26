import React from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const PinMessageModal = ({
  visible,
  onClose,
  pinnedMessages,
  onPressMessage,
}) => {
  console.log(pinnedMessages);
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Danh sách ghim</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="chevron-down" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={pinnedMessages}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.messageItem}
                onPress={() => onPressMessage(item)}
              >
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={20}
                  color="#ccc"
                  style={{ marginRight: 10 }}
                />
                <View style={{ width: "80%" }}>
                  {item.type == "image" &&
                  item.content.split(";").length == 1 ? (
                    <Image
                      source={{
                        uri: item.content,
                      }}
                      style={{ width: 40, height: 40, marginBottom: 4 }}
                    />
                  ) : item.type == "image" &&
                    item.content.split(";").length > 1 ? (
                    <View style={{ flexDirection: "row", columnGap: 4 }}>
                      {item.content.split(";").map((child, index) => {
                        // 4 is maximum image render
                        if (index <= 3)
                          return (
                            <Image
                              key={index}
                              source={{ uri: child }}
                              style={{ width: 40, height: 40 }}
                            />
                          );
                        else if (index == item.content.split(";").length - 1) {
                          return (
                            <View
                              key={index}
                              style={{
                                width: 40,
                                height: 40,
                                backgroundColor: "#ccc",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Text style={{ fontSize: 14, fontWeight: 500 }}>
                                +{item.content.split(";").length - 4}
                              </Text>
                            </View>
                          );
                        }
                      })}
                    </View>
                  ) : (
                    <Text style={styles.messageAuthor}>{item.content}</Text>
                  )}

                  <Text style={styles.messageContent} numberOfLines={1}>
                    Tin nhắn của {item.phoneSender.name}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => onPressMessage(item)}>
                  <Ionicons
                    name="close-circle-outline"
                    size={20}
                    color={"white"}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = {
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    position: "relative",
  },
  modalContainer: {
    width: "100%",
    backgroundColor: "#1f1f1f",
    padding: 16,
    borderRadius: 12,
    maxHeight: "60%",
    position: "absolute",
    top: 80,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  messageItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
  },
  messageAuthor: {
    fontSize: 14,
    color: "#ccc",
    marginBottom: 4,
  },
  messageContent: {
    fontSize: 15,
    color: "#fff",
  },
  separator: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 8,
  },
};

export default PinMessageModal;
