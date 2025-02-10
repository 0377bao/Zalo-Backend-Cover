import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
  Alert,
  Image,
  ScrollView,
  Dimensions,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import Ionicons from "react-native-vector-icons/Ionicons";
import EntypoIcon from "react-native-vector-icons/Entypo";
import AntDesignIcon from "react-native-vector-icons/AntDesign";
import ZocialIcon from "react-native-vector-icons/Zocial";
import FeatherIcon from "react-native-vector-icons/Feather";
import * as ImagePicker from "expo-image-picker";
import { Video } from "expo-av";
import Tag from "./Tag/Tag";

const Post = ({ navigation, route }) => {
  const [inputText, setInputText] = useState("");
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [imageUri, setImageUri] = useState(null);
  const [videoUri, setVideoUri] = useState(null);
  const [showTagFriend, setShowTagFriend] = useState(false);
  const [titleOptionTagFriend, setTitleOptionTagFriend] = useState({
    name: "Tất cả bạn bè",
    description: "Xem bởi bạn bè trên Zalo",
  });

  useEffect(() => {
    const keyboardShow = Keyboard.addListener("keyboardDidShow", () =>
      setShowKeyboard(true)
    );
    const keyboardHide = Keyboard.addListener("keyboardDidHide", () =>
      setShowKeyboard(false)
    );

    return () => {
      keyboardShow.remove();
      keyboardHide.remove();
    };
  }, []);

  // handle choose image or video to post
  const handleChooseImage = async () => {
    // open image or video picker
    let resultImage = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(resultImage);

    if (!resultImage.canceled) {
      setImageUri(resultImage.assets[0].uri);
    }
  };

  // handle choose video
  const handleChooseVideo = async () => {
    // open image or video picker
    let resultVideo = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["videos"],
      allowsEditing: true,
      aspect: [4, 3],
      videoQuality: 1,
    });
    if (!resultVideo.canceled) {
      setVideoUri(resultVideo.assets[0].uri);
    }
  };
  // handle when close write post
  const handleCloseWritePost = () => {
    if (inputText.length > 0 || imageUri != null || videoUri != null) {
      Alert.alert("", "Chưa tạo bài đăng xong. Thoát khỏi trang này?", [
        {
          text: "Ở lại",
          style: "cancel",
        },
        {
          text: "Thoát",
          onPress: () => {
            setInputText("");
            Keyboard.dismiss();
            // goBack to Timeline screen
            navigation.goBack("");
          },
        },
      ]);
    } else {
      setInputText("");
      Keyboard.dismiss();
      // goBack to Timeline screen
      navigation.goBack("");
    }
  };

  // handle post new post
  const handlePostANewPostCreateByUser = () => {
    if (inputText.length > 0) {
      let dataNewPost = {
        caption: inputText,
        imagePost: imageUri,
        createAt: Date.now(),
        createBy: 1, // id of user
        notify: "everyone",
      };
    }

    // call api to post create to server
  };

  // handle link tag
  const handleLinkTag = () => {
    Alert.alert("Thông báo", "Tính năng này đang được cập nhật");
  };

  // handle link tag
  const handleGoogleMap = () => {
    Alert.alert("Thông báo", "Tính năng này đang được cập nhật");
  };

  // handle add music by call api
  const handleAddMusic = () => {
    Alert.alert("Thông báo", "Tính năng này đang được cập nhật");
  };

  // handle add music from device
  const handleAddAlbum = () => {
    Alert.alert("Thông báo", "Tính năng này đang được cập nhật");
  };

  // handle link tag friend
  const handleLinkTagFriend = () => {
    Alert.alert("Thông báo", "Tính năng này đang được cập nhật");
  };

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
      }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        {/** header post */}
        <View
          style={[
            styles.headerPost,
            {
              height: Platform.OS === "ios" ? 100 : 60,
              backgroundColor: "#f7f7f7",
              alignItems: Platform.OS === "ios" ? "flex-end" : "center",
              paddingBottom: Platform.OS === "ios" ? 12 : 0,
            },
          ]}
        >
          <Pressable
            style={{ width: "12%" }}
            onPress={() => handleCloseWritePost()}
          >
            <FontAwesome6Icon
              name="xmark"
              size={24}
              style={{ textAlign: "left" }}
            />
          </Pressable>
          <Pressable
            style={{ width: "76%" }}
            onPress={() => setShowTagFriend(true)}
          >
            <View
              style={{
                width: "100%",
                alignItems: "center",
                flexDirection: "row",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <FontAwesome6Icon name="users" size={15} />
              <Text style={{ fontSize: 15, fontWeight: 600 }}>
                {titleOptionTagFriend.name}
              </Text>
              <FontAwesome6Icon name="caret-down" size={10} />
            </View>
            <Text style={{ fontSize: 14, color: "#828993" }}>
              {titleOptionTagFriend.description}
            </Text>
          </Pressable>
          <Pressable
            style={{ width: "12%" }}
            onPress={handlePostANewPostCreateByUser}
          >
            <FontAwesome6Icon
              name="paper-plane"
              size={24}
              style={{ textAlign: "right" }}
              color={inputText.length <= 0 ? "#b4d2ea" : "#1285fc"}
            />
          </Pressable>
        </View>

        <ScrollView>
          {/** content post */}
          <View style={styles.contentPost}>
            <TextInput
              multiline={true}
              placeholder="Bạn đang nghĩ gì?"
              placeholderTextColor={"#828993"}
              style={{
                fontSize: 20,
                width: "100%",
                minHeight: "8%",
                backgroundColor: "white",
              }}
              onChangeText={(text) => setInputText(text)}
            />
            <View
              style={{
                backgroundColor: "white",
                width: 400,
                height: 400,
              }}
            >
              {imageUri && (
                <Image
                  source={{
                    uri: imageUri,
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                  }}
                />
              )}
              {videoUri && (
                <Video
                  source={{
                    uri: videoUri,
                  }}
                  style={{ width: "100%", height: "100%" }}
                />
              )}
            </View>
          </View>
        </ScrollView>

        {/** file, media */}
        <View
          style={{
            width: "100%",
            paddingHorizontal: 10,
            height: Platform.OS === "ios" ? (!showKeyboard ? 130 : 100) : 110,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 20,
            }}
          >
            <Pressable
              style={styles.buttonActionMusicAlbumTags}
              onPress={handleAddMusic}
            >
              <Ionicons
                name="musical-notes-outline"
                size={15}
                style={{ width: 30, textAlign: "center" }}
              />
              <Text style={{ width: 45, fontSize: 15, textAlign: "left" }}>
                Nhạc
              </Text>
            </Pressable>
            <Pressable
              style={styles.buttonActionMusicAlbumTags}
              onPress={handleAddAlbum}
            >
              <EntypoIcon
                name="folder-images"
                size={15}
                style={{ width: 30, textAlign: "center" }}
              />
              <Text style={{ width: 55, fontSize: 15 }}>Album</Text>
            </Pressable>
            <Pressable
              style={styles.buttonActionMusicAlbumTags}
              onPress={handleLinkTagFriend}
            >
              <AntDesignIcon
                name="tago"
                size={15}
                style={{ width: 30, textAlign: "center" }}
              />
              <Text style={{ width: 85, fontSize: 15 }}>Với bạn bè</Text>
            </Pressable>
          </View>

          <View
            style={{
              height: Platform === "ios" ? 85 : 60,
              width: "100%",
              flexDirection: "row",
            }}
          >
            <View style={{ width: "30%", height: "100%" }}>
              <Pressable style={styles.buttonActionAll}>
                <ZocialIcon
                  name="foursquare"
                  size={22}
                  color={"#6e6e6e"}
                  style={{ textAlign: "center" }}
                />
              </Pressable>
            </View>
            <View
              style={{
                width: "70%",
                flexDirection: "row",
                gap: 10,
                justifyContent: "flex-end",
                height: "100%",
              }}
            >
              <Pressable
                style={styles.buttonActionAll}
                onPress={handleChooseImage}
              >
                <Ionicons
                  name="image-outline"
                  size={24}
                  style={{ width: 30, textAlign: "center" }}
                  color={"#5f5f5f"}
                />
              </Pressable>
              <Pressable
                style={styles.buttonActionAll}
                onPress={handleChooseVideo}
              >
                <EntypoIcon
                  name="youtube"
                  size={24}
                  style={{ width: 30, textAlign: "center" }}
                  color={"#5f5f5f"}
                />
              </Pressable>
              <Pressable style={styles.buttonActionAll} onPress={handleLinkTag}>
                <FeatherIcon
                  name="link"
                  size={24}
                  style={{ width: 30, textAlign: "center" }}
                  color={"#5f5f5f"}
                />
              </Pressable>
              <Pressable
                style={styles.buttonActionAll}
                onPress={handleGoogleMap}
              >
                <FeatherIcon
                  name="map-pin"
                  size={24}
                  style={{ width: 30, textAlign: "center" }}
                  color={"#5f5f5f"}
                />
              </Pressable>
            </View>
          </View>
        </View>
        <Tag
          visible={showTagFriend}
          onClose={() => setShowTagFriend(false)}
          optionTagFriend={setTitleOptionTagFriend}
        />
        <StatusBar style="auto" />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    position: "relative",
  },
  headerPost: {
    width: "100%",
    flexDirection: "row",
    paddingHorizontal: 15,
    justifyContent: "space-between",
  },
  contentPost: {
    width: "100%",
    paddingHorizontal: 10,
    paddingTop: 8,
    flex: 1,
    alignItems: "center",
  },
  buttonActionMusicAlbumTags: {
    height: 35,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#d6d6d6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonActionAll: {
    width: 40,
    height: 40,
  },
});

export default Post;
