import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  FlatList
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
import { MessageHiddenItem } from "../../../../components";
import { useDispatch, useSelector } from "react-redux";
import { unHiddenChat } from "../../../../redux/slice/ChatReducer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosConfig from "../../../../utilities/axios";

const MessageHidden = ({ navigation, route }) => {
  const chatHidden = useSelector(state => state.chatSlice.arrChatBeHidden);
  const dispatch = useDispatch();
  const [token, setToken] = useState({});
  const user = useSelector(state => state.userSlice.value);


  useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem("userCurrent");
        const userParse = JSON.parse(userJson);
        setToken({
          accessToken: userParse.accessToken,
          refreshToken: userParse.refreshToken,
        });
      } catch (err) {
        console.log("Không lấy được thông tin user");
      }
    })();
  }, []);

  const handleUnHiddenChat = async (chatId) => {
     try {
      const res = await axiosConfig(token.accessToken).post(
        `/chat-service/api/userEffectChat/unHidden-chat/${user.userID}`,
        {
          chatID: chatId,
          phoneSender: user.phone,
        }
      );

      if (res.data.status == "OK") {
        dispatch(unHiddenChat({chatId}))
      }
    } catch (err) {
      console.log(err);
    }
    
  }
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Danh sách tin nhắn ẩn</Text>
      </View>
      <View style={{width: '100%', paddingHorizontal: 10}}>
        <FlatList 
          data={chatHidden}
          renderItem={({item}) => <MessageHiddenItem item={item} onUnHidden = {handleUnHiddenChat}/>}
          keyExtractor={(item, index) => index}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default MessageHidden;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#faf9ff",
  },
  header: {
    backgroundColor: "#0099FF",
    padding: 10,
    paddingLeft: 15,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    gap: 12,
    flexDirection: "row",
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "500",
  },
});
