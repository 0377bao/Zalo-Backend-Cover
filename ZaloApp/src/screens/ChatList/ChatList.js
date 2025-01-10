import React, { useState } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
import { ChatListItem, GlobalHeader, StatusBarIOS } from "../../components";

const ChatList = ({ route, navigation }) => {
  const [activeTab, setActiveTab] = useState("Ưu tiên");
  return (
    <>
      <StatusBarIOS />
      <GlobalHeader route={{ name: "chatlist" }} navigation={navigation} />
      <ScrollView contentContainerStyle={style.container}>
        <View style={style.chooseOption}>
          <TouchableOpacity
            style={style.chooseBtn}
            onPress={() => setActiveTab("Ưu tiên")}
          >
            <Text style={{ fontWeight: 500 }}>Ưu tiên</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[style.chooseBtn]}
            onPress={() => setActiveTab("Khác")}
          >
            <Text style={{ color: "gray" }}>Khác</Text>
          </TouchableOpacity>
        </View>

        {activeTab === "Ưu tiên" ? (
          <ChatListItem />
        ) : (
          <View>
            <Text>Khác</Text>
          </View>
        )}
      </ScrollView>
    </>
  );
};

export default ChatList;

const style = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    width: "100%",
    backgroundColor: "white",
  },
  chooseOption: {
    flex: 0.075,
    backgroundColor: "white",
    width: "100%",
    paddingHorizontal: 10,
    flexDirection: "row",
    gap: 5,
    borderBottomWidth: 0.25,
    borderColor: "gray",
  },
  chooseBtn: {
    backgroundColor: "white",
    width: "25%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "gray",
  },
  // chatListContainer: {
  //   flex: 1,
  //   width: "100%",
  // },
  // chatListItem: {
  //   flex: 0.13,
  //   width: "100%",
  //   flexDirection: "row",
  //   borderBottomWidth: 0.5,
  //   borderColor: "gray",
  // },
  // avatarContainer: {
  //   width: "25%",
  //   height: "100%",
  //   justifyContent: "center",
  //   alignItems: "center",
  // },
  // chatInfoContainer: {
  //   width: "50%",
  //   height: "100%",
  //   flexDirection: "column",
  //   justifyContent: "center",
  //   alignItems: "flex-start",
  //   gap: 5,
  // },
  // statusContainer: {
  //   width: "25%",
  //   height: "100%",
  //   flexDirection: "column",
  //   paddingHorizontal: 10,
  // },
  // avt: {
  //   width: 60,
  //   height: 60,
  //   borderRadius: 50,
  //   backgroundColor: "white",
  // },
  // pinIconAndTimeContainer: {
  //   width: "100%",
  //   height: "50%",
  //   flexDirection: "row",
  // },
  // nouContainer: {
  //   width: "100%",
  //   height: "50%",
  //   justifyContent: "flex-start",
  //   alignItems: "flex-end",
  //   paddingVertical: 3,
  // },
  // numberUnreadSymbol: {
  //   width: 30,
  //   height: 25,
  //   backgroundColor: "red",
  //   borderRadius: 50,
  //   justifyContent: "center",
  //   alignItems: "center",
  // },
});
