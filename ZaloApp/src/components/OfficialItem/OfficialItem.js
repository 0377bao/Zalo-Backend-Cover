import React from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome6";

const OfficialItem = ({
  item = { name: "Thuận Nguyễn", img: null, tick: false },
}) => {
  return (
    <Pressable
      style={styles.container}
      onPress={() => alert("chuyen trang chat")}
    >
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          position: "relative",
        }}
      >
        <Image
          source={item.img}
          style={{
            borderRadius: 25,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        {item.tick == true && (
          <Icon
            name="circle-check"
            size={14}
            style={{
              position: "absolute",
              bottom: 2,
              right: 0,
              backgroundColor: "yellow",
              borderRadius: 14,
            }}
          />
        )}
      </View>
      <View style={{ width: "80%", paddingHorizontal: 15 }}>
        <Text style={{ fontSize: 17 }}>{item.name}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 65,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    backgroundColor: "white",
  },
});

export default OfficialItem;
