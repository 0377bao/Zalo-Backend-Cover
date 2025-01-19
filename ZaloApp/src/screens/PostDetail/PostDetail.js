import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import Ionicons from "react-native-vector-icons/Ionicons";
import ZocialIcon from "react-native-vector-icons/Zocial";
import { LinearGradient } from "expo-linear-gradient";
import { CommentItem, CommentList, PostItem } from "../../components";

const PostDetail = ({ navigation, route }) => {
  const [input, setInput] = useState("");
  const [listComment, setListComment] = useState([1]);
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        {/** Header */}
        <LinearGradient
          colors={["#0087fd", "#07a8f8"]}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 1, y: 0.8 }}
          style={[
            styles.headerPostDetail,
            {
              height: Platform.OS === "ios" ? 90 : 50,
              paddingTop: Platform.OS == "ios" ? 30 : 0,
            },
          ]}
        >
          <View
            style={{
              width: "75%",
              alignItems: "center",
              flexDirection: "row",
              gap: 10,
            }}
          >
            <TouchableOpacity onPress={() => navigation.goBack("")}>
              <FontAwesome6Icon name="chevron-left" size={20} color={"white"} />
            </TouchableOpacity>
            <Text
              style={{
                fontSize: 18,
                color: "white",
                fontWeight: 600,
                marginLeft: 14,
              }}
            >
              Bình luận
            </Text>
          </View>
          <View
            style={{
              width: "25%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            <TouchableOpacity>
              <Ionicons name="chatbox-ellipses" size={24} color={"white"} />
            </TouchableOpacity>
            <TouchableOpacity>
              <FontAwesome6Icon name="ellipsis" size={22} color={"white"} />
            </TouchableOpacity>
          </View>
        </LinearGradient>
        <StatusBar style="auto" />

        {/** content of post */}
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View
            style={{ height: 10, width: "100%", backgroundColor: "white" }}
          />
          <PostItem viewDetail />
          {/** comment list */}
          {listComment.length > 0 ? (
            <CommentList />
          ) : (
            <View
              style={{
                width: "100%",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FontAwesome6Icon
                name="message"
                size={25}
                color={"#dedede"}
                style={{
                  width: "25%",
                  textAlign: "center",
                }}
              />
              <View
                style={{
                  width: "80%",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: 4,
                }}
              >
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 16,
                    fontWeight: "bold",
                    color: "#718d9b",
                  }}
                >
                  Chưa có bình luận nào
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    textAlign: "center",
                    color: "#787f89",
                    marginTop: 5,
                  }}
                >
                  Thả sticker cho bài đăng này
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/** input comment */}
        <View
          style={[
            styles.inputComment,
            {
              height: Platform.OS === "ios" ? 85 : 60,
              paddingBottom: Platform.OS === "ios" ? 17 : 0,
            },
          ]}
        >
          <View
            style={{
              width: "80%",
              height: "100%",
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={{ width: "15%", alignItems: "center", height: 30 }}
            >
              <ZocialIcon
                name="foursquare"
                size={22}
                color={"#6e6e6e"}
                style={{ textAlign: "center" }}
              />
            </TouchableOpacity>
            <TextInput
              style={{
                width: "85%",
                color: "black",
                fontSize: 16,
                paddingVertical: Platform.OS === "ios" ? 4 : 0,
              }}
              placeholder="Nhập tin nhắn"
              placeholderTextColor={"#9b9b9b"}
              value={input}
              onChangeText={(text) => setInput(text)}
            />
          </View>
          <View
            style={{
              width: "20%",
              height: "100%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            <TouchableOpacity
              style={{
                width: 30,
                height: 30,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FontAwesome6Icon
                name="image"
                size={22}
                color={"#6e6e6e"}
                style={{ textAlign: "center" }}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                width: 30,
                height: 30,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="send"
                size={22}
                color={input.length > 0 ? "#1485fd" : "#b7d3eb"}
                style={{ textAlign: "center" }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  headerPostDetail: {
    height: 50,
    width: "100%",
    flexDirection: "row",
    paddingHorizontal: 15,
  },
  inputComment: {
    width: "100%",
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#dddddd",
    alignItems: "center",
  },
});

export default PostDetail;
