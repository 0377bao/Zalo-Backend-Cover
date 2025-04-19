import React from "react";
import { Modal, View, Text, FlatList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const PinMessageModal = ({
  visible,
  onClose,
  pinnedMessages,
  onPressMessage,
}) => {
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
            <Text style={styles.headerText}>
              Danh sách ghim ({pinnedMessages.length})
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="chevron-down" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={pinnedMessages}
            keyExtractor={(item) => item.id}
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
                <View>
                  <Text style={styles.messageAuthor}>{item.senderName}</Text>
                  <Text style={styles.messageContent} numberOfLines={1}>
                    {item.content}
                  </Text>
                </View>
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
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#1f1f1f",
    padding: 16,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    maxHeight: "60%",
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
