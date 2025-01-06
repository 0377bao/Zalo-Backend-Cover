import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";

const ContactItem = () => {
  return (
    <TouchableOpacity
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
          source={{
            uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTmWU2o0jIYp90Yxd1BYrUzaIZhiumks1SZQ&s",
          }}
          width={"100%"}
          height={"100%"}
          style={{ borderRadius: 25 }}
        />
        <Icon
          name="circle"
          size={10}
          style={{
            position: "absolute",
            bottom: 3,
            right: 0,
            backgroundColor: "#3bd58d",
            borderRadius: 10,
          }}
        />
      </View>
      <View style={{ width: "65%", paddingHorizontal: 15 }}>
        <Text style={{ fontSize: 17 }}>Việt Trì - Phú Thọ</Text>
      </View>
      <View
        style={{
          width: "20%",
          flexDirection: "row",
          alignItems: "center",
          gap: 25,
        }}
      >
        <Pressable>
          <Icon name="phone" size={20} />
        </Pressable>
        <Pressable>
          <Icon name="video" size={20} />
        </Pressable>
      </View>
    </TouchableOpacity>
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
  },
});

export default ContactItem;
