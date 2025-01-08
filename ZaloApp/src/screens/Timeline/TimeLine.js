import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { GlobalHeader, StatusBarIOS } from "../../components";

const TimeLine = ({ route, navigation }) => {
  const [optionPost, setOptionPost] = useState([
    {
      id: 1,
      name: "Ảnh",
      icon: "",
      linkScreen: "",
    },
    {
      id: 2,
      name: "Video",
      icon: "",
      linkScreen: "",
    },
    {
      id: 3,
      name: "Album",
      icon: "",
      linkScreen: "",
    },
    {
      id: 4,
      name: "Kỷ niệm",
      icon: "",
      linkScreen: "",
    },
  ]);
  return (
    <View style={styles.container}>
      <StatusBarIOS />
      {/** Header */}
      <GlobalHeader route={route} navigation={navigation} />
      {/** Header Post */}
      <View style={styles.headerPost}>
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 15,
            marginVertical: 12,
          }}
        >
          <View style={{ width: 60, height: 60, borderRadius: 30 }}>
            <Image
              source={{
                uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4OXFAwcqNkdv9HZ7Uk9yXAzepPNecY9ndrg&s",
              }}
              style={{ width: "100%", height: "100%", borderRadius: 30 }}
            />
          </View>
          <Pressable style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, color: "#78797d" }}>
              Hôm nay bạn thế nào?
            </Text>
          </Pressable>
        </View>
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 5,
          }}
        >
          {optionPost.map((item) => (
            <TouchableOpacity
              style={{
                width: "24%",
                height: 30,
                backgroundColor: "gray",
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image />
              <Text style={{ fontSize: 15 }}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  headerPost: {
    width: "100%",
    height: 130,
    backgroundColor: "red",
    paddingHorizontal: 15,
  },
});

export default TimeLine;
