import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  Pressable,
  TouchableOpacity,
  Platform,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import AntDesign from "react-native-vector-icons/AntDesign";

const BaseProfile = ({ navigation, route }) => {
  const { item } = route?.params;
  return (
    <View style={styles.container}>
      {/** header */}
      <View style={styles.header}>
        <Image
          source={{
            uri:
              item.background != null
                ? `${item.background}`
                : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhvrFmJQjUrw9g4pNvkq4JWmLElgNjnAafNA&s",
          }}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <View style={styles.option_header}>
          <View style={styles.left_option_header}>
            <Pressable
              style={styles.button}
              onPress={() => navigation.goBack("")}
            >
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </Pressable>
          </View>
          <View style={styles.right_option_header}>
            {/* <Pressable style={styles.button}>
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </Pressable>
            <Pressable style={styles.button}>
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </Pressable> */}
            <Pressable style={styles.button}>
              <FontAwesome6Icon name="ellipsis" size={20} color={"white"} />
            </Pressable>
          </View>
        </View>
      </View>
      <View style={styles.avatar}>
        <Image
          source={{
            uri:
              item.avatar != null
                ? `${item.avatar}`
                : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhvrFmJQjUrw9g4pNvkq4JWmLElgNjnAafNA&s",
          }}
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            borderWidth: 2,
            borderColor: "#e7e7e7",
            objectFit: "cover",
          }}
        />
      </View>
      <View style={styles.content}>
        {/** thanh chắn view nội dung không bị che khuất */}
        <View style={{ height: 50, width: "100%" }} />
        <View style={styles.description}>
          <Text style={{ fontSize: 18, fontWeight: "bold", marginVertical: 8 }}>
            {item.name}
          </Text>
          <Text
            style={{
              fontSize: 16,
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            {item.bio != null
              ? item.bio
              : `Tự tin và chiến thắng, Tự tin và chiến thắng, Tự tin và chiến thắng`}
          </Text>
        </View>
        <View style={styles.option_content}>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              width: 120,
              height: 40,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              backgroundColor: "white",
            }}
          >
            <AntDesign name="message1" size={18} />
            <Text style={{ color: "black", fontSize: 16, textAlign: "center" }}>
              Nhắn tin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              width: 200,
              height: 40,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              backgroundColor: "#0069ff",
            }}
            onPress={() => navigation.navigate("RequestFriendOnChat", { item })}
          >
            <FontAwesome6Icon name="user-plus" size={18} color={"white"} />
            <Text style={{ color: "white", fontSize: 16, textAlign: "center" }}>
              Gửi lời mời kết bạn
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    position: "relative",
  },
  header: {
    flex: 1,
    position: "relative",
  },
  content: {
    flex: 2,
  },
  option_header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: Platform.OS == "ios" ? 80 : 45,
    paddingHorizontal: 5,
    flexDirection: "row",
    alignItems: Platform.OS == "ios" ? "flex-end" : "center",
    justifyContent: "space-between",
  },
  right_option_header: {
    width: "30%",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
  },
  left_option_header: {
    width: "60%",
  },
  avatar: {
    position: "absolute",
    top: "25%",
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  button: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  option_content: {
    width: "100%",
    alignItems: "center",
    justifyContent: "space-around",
    flexDirection: "row",
  },
  description: {
    minHeight: 60,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
});

export default BaseProfile;
