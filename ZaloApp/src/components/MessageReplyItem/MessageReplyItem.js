import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { formatUTC7 } from "../../utilities";
import { useSelector } from "react-redux";

export default function MessageReplyItem({ item }) {
  const user = useSelector((state) => state.userSlice.value);
  const chatItem = useSelector((state) => state.chatSlice.chatItem);

  const renderNameReply = (item) => {
    const type = typeof item.phoneSender;
    switch (type) {
      case "object":
        return item.phoneSender.name;
      case "string":
        return item.phoneSender != user.phone
          ? chatItem.find((i) => i.phone == item.phoneSender).name
          : "";
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: "row", width: "100%" }}>
        <View style={styles.sideLine} />
        <View style={styles.content}>
          <Text style={styles.name}>{renderNameReply(item)}</Text>
          <Text style={styles.subText}>{item.replyMessageID.content}</Text>
        </View>
      </View>
      <View>
        <Text style={styles.bottomText}>{item.content}</Text>
        <Text
          style={{
            fontSize: 12,
            color: "gray",
            marginTop: 7,
            marginLeft: 3,
          }}
        >
          {formatUTC7(item.time)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#DDF3FF", // xanh nhạt
    borderRadius: 10,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3, // Android
    alignItems: "flex-start",
    width: 200,
  },
  sideLine: {
    width: 3,
    height: "100%",
    backgroundColor: "#2196F3", // màu xanh đậm
    borderRadius: 2,
    marginRight: 8,
  },
  content: {
    width: "100%",
  },
  name: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 2,
  },
  subText: {
    color: "gray",
    fontSize: 14,
    marginBottom: 4,
  },
  bottomText: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "500",
  },
});
