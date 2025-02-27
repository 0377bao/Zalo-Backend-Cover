import React, { useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";

const CommentItem = ({ item }) => {
  const [like, setLike] = useState(false);
  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Image
          source={{
            uri: `${item.avatar}`,
          }}
          style={{ width: "100%", height: "100%", borderRadius: 25 }}
        />
      </View>
      <View style={styles.contentStyle}>
        <Text style={{ fontSize: 17, fontWeight: 600 }}>{item.username}</Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            width: "100%",
            flexWrap: "wrap",
            overflow: "hidden",
          }}
        >
          {item.tagFriend.length > 0 && (
            <Text
              style={{
                fontSize: 16,
                color: "#1c86f4",
                marginRight: 5,
              }}
            >
              {item.tagFriend.map((friend) => friend).join(" ")}
            </Text>
          )}
          <Text
            style={{
              fontSize: 16,
              color: "black",
              marginVertical: 2,
            }}
          >
            {item.content}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 15,
            width: "100%",
          }}
        >
          <Text style={{ fontSize: 15, color: "#a6a9ae" }}>19 phút trước</Text>
          <TouchableOpacity>
            <Text style={{ fontSize: 15, color: "#3f3f3f" }}>Phản hồi</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        style={{ width: "20%", height: "100%", paddingTop: 6 }}
        onPress={() => setLike(!like)}
      >
        {like && (
          <Image
            source={require("../../../assets/img/IconImage/heart.png")}
            style={{ width: 22, height: 22, alignSelf: "flex-start" }}
          />
        )}
        {!like && (
          <FontAwesome6Icon
            name="heart"
            size={22}
            color={"black"}
            style={{ alignSelf: "flex-start" }}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignSelf: "flex-start",
  },
  contentStyle: {
    paddingLeft: 15,
    width: "80%",
    columnGap: 10,
  },
});

export default CommentItem;
