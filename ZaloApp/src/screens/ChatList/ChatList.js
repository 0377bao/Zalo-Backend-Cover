import React from "react";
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
import { GlobalHeader } from "../../components";

const ChatList = ({ route, navigation }) => {
  return (
    <>
      <GlobalHeader route={{ name: "chatlist" }} navigation={navigation} />
      <ScrollView contentContainerStyle={style.container}>
        <View style={style.chooseOption}>
          <TouchableOpacity style={style.chooseBtn}>
            <Text style={{ fontWeight: 500 }}>Ưu tiên</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[style.chooseBtn]}>
            <Text style={{ color: "gray" }}>Khác</Text>
          </TouchableOpacity>
        </View>

        <View style={style.chatListContainer}>
          {/* If Pinned Icon, Change Background Color ##f9f9f9 */}
          {/* My Cloud */}
          <TouchableOpacity
            style={[style.chatListItem, { backgroundColor: "#f9f9f9" }]}
          >
            {/* Avatar Chat Here */}
            <View style={style.avatarContainer}>
              <Image
                style={style.avt}
                source={require("../../../assets/img/ChatList/MyCloud/My_Cloud_Avt-removebg-preview.png")}
              ></Image>
            </View>

            {/* Chat Info Here */}

            <View style={style.chatInfoContainer}>
              <Text style={{ fontSize: 18 }}>Cloud của tôi</Text>
              <Text style={{ fontSize: 14, color: "#747373" }}>[Hình ảnh]</Text>
            </View>

            {/* Status Here */}
            <View style={style.statusContainer}>
              {/* Pin Icon and Local Date Time Here */}
              <View style={style.pinIconAndTimeContainer}>
                <View
                  style={{
                    width: "30%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  <AntDesign
                    name="pushpino"
                    size={20}
                    color="#747373"
                    style={{ transform: [{ rotate: "90deg" }] }}
                  />
                </View>
                <View
                  style={{
                    width: "70%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "#747373" }}>10 giờ</Text>
                </View>
              </View>

              {/* Number of unread messages here */}
              <View style={style.nouContainer}>
                {/* Nothing here because this is My Cloud Component */}
              </View>
            </View>
          </TouchableOpacity>

          {/* User 1*/}
          {/* Pinned, Unread */}
          <TouchableOpacity
            style={[style.chatListItem, { backgroundColor: "#f9f9f9" }]}
          >
            {/* Avatar Chat Here */}
            <View style={style.avatarContainer}>
              <Image
                style={style.avt}
                source={require("../../../assets/img/Profile/Default profile.jpg")}
              ></Image>
            </View>

            {/* Chat Info Here */}

            <View style={style.chatInfoContainer}>
              <Text style={{ fontSize: 18 }}>User 1</Text>
              <Text style={{ fontSize: 14, color: "#747373" }}>
                Lorem ipsum dolor sit ...{" "}
              </Text>
            </View>

            {/* Status Here */}
            <View style={style.statusContainer}>
              {/* Pin Icon and Local Date Time Here */}
              <View style={style.pinIconAndTimeContainer}>
                <View
                  style={{
                    width: "30%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  <AntDesign
                    name="pushpino"
                    size={20}
                    color="#747373"
                    style={{ transform: [{ rotate: "90deg" }] }}
                  />
                </View>
                <View
                  style={{
                    width: "70%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "#747373" }}>10 giờ</Text>
                </View>
              </View>

              {/* Number of unread messages here */}
              <View style={style.nouContainer}>
                <View style={style.numberUnreadSymbol}>
                  <Text
                    style={{ color: "white", fontSize: 15, fontWeight: "bold" }}
                  >
                    1
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* User 2*/}
          {/* Not Pinned, Unread */}
          <TouchableOpacity
            style={[style.chatListItem, { backgroundColor: "none" }]}
          >
            {/* Avatar Chat Here */}
            <View style={style.avatarContainer}>
              <Image
                style={style.avt}
                source={require("../../../assets/img/Profile/Default profile.jpg")}
              ></Image>
            </View>

            {/* Chat Info Here */}

            <View style={style.chatInfoContainer}>
              <Text style={{ fontSize: 18 }}>User 1</Text>
              <Text style={{ fontSize: 14, color: "#747373" }}>
                Lorem ipsum dolor sit ...{" "}
              </Text>
            </View>

            {/* Status Here */}
            <View style={style.statusContainer}>
              {/* Pin Icon and Local Date Time Here */}
              <View style={style.pinIconAndTimeContainer}>
                <View
                  style={{
                    width: "30%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  {/* <AntDesign name="pushpino" 
                                size={20} 
                                color="#747373"
                                style={{transform: [{rotate: '90deg'}]}}/> */}
                </View>
                <View
                  style={{
                    width: "70%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "#747373" }}>10 giờ</Text>
                </View>
              </View>

              {/* Number of unread messages here */}
              <View style={style.nouContainer}>
                <View style={style.numberUnreadSymbol}>
                  <Text
                    style={{ color: "white", fontSize: 15, fontWeight: "bold" }}
                  >
                    1
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </View>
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
  chatListContainer: {
    flex: 1,
    width: "100%",
  },
  chatListItem: {
    flex: 0.13,
    width: "100%",
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderColor: "gray",
  },
  avatarContainer: {
    width: "25%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  chatInfoContainer: {
    width: "50%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 5,
  },
  statusContainer: {
    width: "25%",
    height: "100%",
    flexDirection: "column",
    paddingHorizontal: 10,
  },
  avt: {
    width: 60,
    height: 60,
    borderRadius: 50,
    backgroundColor: "white",
  },
  pinIconAndTimeContainer: {
    width: "100%",
    height: "50%",
    flexDirection: "row",
  },
  nouContainer: {
    width: "100%",
    height: "50%",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingVertical: 3,
  },
  numberUnreadSymbol: {
    width: 30,
    height: 25,
    backgroundColor: "red",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
});
