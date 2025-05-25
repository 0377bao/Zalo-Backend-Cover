import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
const MessageHiddenItem = ({ item, onUnHidden }) => {
  return (
    <View style={styles.container}>
      <Image
        source={{
          uri:
            item.avatar ||
            "https://img.freepik.com/premium-vector/user-profile-icon-flat-style-member-avatar-vector-illustration-isolated-background-human-permission-sign-business-concept_157943-15752.jpg?semt=ais_hybrid&w=740",
        }}
        style={styles.avatar}
      />
      <View style={styles.info}>
        <Text style={styles.name}>
          {item.typeChat == "group" ? item.nameChat : item.name}
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={() => onUnHidden(item.chatID)}>
        <Text style={styles.buttonText}>Gỡ ẩn</Text>
      </TouchableOpacity>
    </View>
  );
};

export default MessageHiddenItem;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
  },
  info: {
    flex: 1,
    justifyContent: "center",
    paddingRight: 5
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "red",
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
  },
});
