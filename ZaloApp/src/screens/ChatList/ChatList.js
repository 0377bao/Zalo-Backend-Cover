import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";

import { ChatListItem, GlobalHeader, StatusBarIOS } from "../../components";
import { OtherItem } from "../../components";
import { useSelector } from "react-redux";

const ChatList = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState("Ưu tiên");
  const chatList = useSelector((state) => state.chatSlice.chatList);
  // console.log("re-render");
  //console.log("trang chat list", chatList);

  // Tìm kiếm từ khóa
  const [searchKeyword, setSearchKeyword] = useState("");
  const filteredChatList = searchKeyword != "" ? chatList.filter((chat) =>
    chat.name?.toLowerCase().includes(searchKeyword.toLowerCase())
  ) : chatList;
  

  return (
    <>
      <StatusBarIOS />
      <GlobalHeader 
      route={{ name: "chatlist" }} 
      navigation={navigation} 
      searchKeyword={searchKeyword}
      setSearchKeyword={setSearchKeyword}
      />
      <ScrollView contentContainerStyle={style.container}>
        <View style={style.chooseOption}>
          <TouchableOpacity
            style={[
              style.chooseBtn,
              activeTab === "Ưu tiên"
                ? { borderBottomWidth: 1, borderColor: "black" }
                : { borderBottomWidth: 0 },
            ]}
            onPress={() => setActiveTab("Ưu tiên")}
          >
            <Text style={{ fontWeight: 500 }}>Ưu tiên</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              style.chooseBtn,
              activeTab === "Khác"
                ? { borderBottomWidth: 1, borderColor: "black" }
                : { borderBottomWidth: 0 },
            ]}
            onPress={() => setActiveTab("Khác")}
          >
            <Text style={{ color: "gray" }}>Khác</Text>
          </TouchableOpacity>
        </View>

        {/* Ưu tiên */}
        {activeTab === "Ưu tiên" ? (
          <ChatListItem navigation={navigation} data={filteredChatList} />
        ) : (
          <OtherItem />
        )}
      </ScrollView>
      <StatusBar style="auto" />
    </>
  );
};

export default ChatList;

const style = StyleSheet.create({
  container: {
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
    height: "100%",
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "gray",
  },
});
