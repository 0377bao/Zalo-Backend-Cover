import React from "react";
import { View, Text, StyleSheet, FlatList, Image } from "react-native";
import { formatUTC7 } from "../../utilities";
import { useSelector } from "react-redux";
import { Video } from "expo-av";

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
          {item.replyMessageID.type == "image" &&
          item.replyMessageID.content.split(";").length == 1 ? (
            <Image
              source={{ uri: item.replyMessageID.content }}
              style={{ width: 40, height: 40 }}
            />
          ) : item.replyMessageID.type == "image" &&
            item.replyMessageID.content.split(";").length > 1 ? (
            <View style={{ flexDirection: "row", columnGap: 4 }}>
              {item.replyMessageID.content.split(";").map((child, index) => {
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
          ) : item.replyMessageID.type == "file" &&
            item.replyMessageID.content.substring(
              item.replyMessageID.content.lastIndexOf(".") + 1
            ) === "mp4" ? (
            <Video
              source={{
                uri: item.replyMessageID.content,
              }}
              style={{width: 40, height: 40}}
            />
          ) : item.replyMessageID.type == "file" &&
            item.replyMessageID.content.substring(
              item.replyMessageID.content.lastIndexOf(".") + 1
            ) !== "mp4" ? (
            <Text style={styles.subText}>{item.replyMessageID.content}</Text>
          ) : (
            <Text style={styles.subText}>{item.replyMessageID.content}</Text>
          )}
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
