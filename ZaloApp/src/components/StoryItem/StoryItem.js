import React, { use, useEffect } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";

const StoryItem = ({ item, onPress }) => {
  return (
    <TouchableOpacity
      style={{
        width: 120,
        height: "85%",
        backgroundColor: "pink",
        borderRadius: 10,
        position: "relative",
        marginRight: 10,
      }}
      onPress={onPress}
    >
      <Image
        source={{
          uri: `${item.picturePost}`,
        }}
        style={{ width: "100%", height: "100%", borderRadius: 10 }}
        alt="picture-user"
      />
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -15%)",
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 2,
          borderColor: "white",
        }}
      >
        <Image
          source={{
            uri: `${item.avatar}`,
          }}
          alt="avatar-user"
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
          }}
        />
      </View>
      <Text
        style={{
          fontSize: 14,
          position: "absolute",
          flexWrap: "nowrap",
          overflow: "hidden",
          width: "100%",
          bottom: 4,
          color: "white",
          paddingHorizontal: 10,
          textAlign: "center",
        }}
        numberOfLines={1}
      >
        {item.username}
      </Text>
    </TouchableOpacity>
  );
};

export default StoryItem;
