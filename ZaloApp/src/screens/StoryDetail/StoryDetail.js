import React, { useState, useRef, useEffect } from "react";
import {
  View,
  TextInput,
  Text,
  ImageBackground,
  Image,
  StyleSheet,
  Pressable,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
  Animated,
  StatusBar,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import { Audio } from "expo-av";
const StoryDetail = ({ navigation, route }) => {
  const [mute, setMute] = useState(true);
  const [progress, setProgress] = useState(new Animated.Value(0));
  const [soundAudio, setSoundAudio] = useState(null);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const { data: contentStory } = route.params;

  // load audio automatically
  const musicBackground = async () => {
    const { sound } = await Audio.Sound.createAsync({
      uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    });
    setSoundAudio(sound);
    await sound.playAsync();
    await sound.setIsMutedAsync(false);
  };

  useEffect(() => {
    let timer = setTimeout(() => {
      // navigation.goBack("");
    }, 20000);
    Animated.timing(progress, {
      toValue: 5, // Quay lại vị trí ban đầu
      duration: 20000, // Thời gian quay lại
      useNativeDriver: false,
    }).start();

    // await musicBackground();

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    Keyboard.addListener("keyboardDidShow", () => setShowKeyboard(true));
    Keyboard.addListener("keyboardDidHide", () => setShowKeyboard(false));
    return () =>
      Keyboard.removeAllListeners("keyboardDidShow", "keyboardDidHide");
  });

  // xét hạng mức quy đổi của thanh trạng thái qua %
  const progressAnimation = progress.interpolate({
    inputRange: [0, 5],
    outputRange: ["0%", "100%"],
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "transparent" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={style.container}>
        <ImageBackground
          source={{
            uri: `${contentStory.picturePost}`,
          }}
          style={{ width: "100%", height: "100%", position: "relative" }}
        >
          {/** slider  */}
          <View
            style={[
              style.slideContainer,
              {
                top: Platform.OS === "ios" ? 40 : 10,
              },
            ]}
          >
            {[1].map((item) => (
              <View
                key={item}
                style={[
                  style.sliderTrack,
                  {
                    width: 100 / [1].length + "%",
                  },
                ]}
              >
                <Animated.View
                  style={[
                    style.sliderThumb,
                    {
                      width: progressAnimation,
                    },
                  ]}
                />
              </View>
            ))}
          </View>

          {/** Header story detail */}
          <View
            style={[
              style.headerStoryDetail,
              {
                marginTop: Platform.OS === "ios" ? 35 : 0,
              },
            ]}
          >
            <View
              style={{
                width: "70%",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View style={{ width: 40, height: 40, borderRadius: 20 }}>
                <Image
                  source={{
                    uri: `${contentStory.avatar}`,
                  }}
                  style={{ width: "100%", height: "100%", borderRadius: 25 }}
                />
              </View>
              <Text style={{ fontSize: 16, color: "white", marginLeft: 20 }}>
                {contentStory.username}
              </Text>
            </View>
            <Pressable
              style={{ width: "20%" }}
              onPress={() => navigation.goBack("")}
            >
              <FontAwesome6Icon
                name="xmark"
                size={20}
                color={"white"}
                style={{ textAlign: "right" }}
              />
            </Pressable>
          </View>
          {/** on off audio */}
          <View
            style={{
              width: "100%",
              height: 45,
              paddingHorizontal: 15,
            }}
          >
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: "#ccc",
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => setMute(!mute)}
            >
              {!mute && (
                <FontAwesome6Icon
                  name="volume-high"
                  size={20}
                  color={"white"}
                  style={{ textAlign: "center" }}
                />
              )}
              {mute && (
                <FontAwesome6Icon
                  name="volume-xmark"
                  size={20}
                  color={"white"}
                  style={{ textAlign: "center" }}
                />
              )}
            </TouchableOpacity>
          </View>
          {/** Comment */}
          <View
            style={{
              width: "100%",
              height: 80,
              position: "absolute",
              bottom: 25,
              left: 0,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 10,
            }}
          >
            <View
              style={{
                width: showKeyboard == true ? "90%" : "50%",
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#333333",
                justifyContent: "center",
                borderRadius: 20,
                paddingHorizontal: 10,
                height: 45,
              }}
            >
              <FontAwesome6Icon
                name="comment-dots"
                size={20}
                color={"white"}
                style={{ width: "15%", textAlign: "center" }}
              />
              <TextInput
                placeholder="Gửi tin nhắn..."
                placeholderTextColor={"white"}
                style={{ width: "80%", marginLeft: 5 }}
              />
            </View>
            {showKeyboard && (
              <View style={{ width: "10%", padding: 4 }}>
                <FontAwesome6Icon
                  name="paper-plane"
                  size={20}
                  color={"white"}
                  style={{ textAlign: "right" }}
                />
              </View>
            )}
            {!showKeyboard && (
              <View
                style={{
                  width: "50%",
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <Pressable style={style.iconReactionStyle}>
                  <Image
                    source={require("../../../assets/img/IconImage/heart.png")}
                    style={{ width: 25, height: 25 }}
                  />
                </Pressable>
                <Pressable style={style.iconReactionStyle}>
                  <Image
                    source={require("../../../assets/img/IconImage/like.png")}
                    style={{ width: 25, height: 25 }}
                  />
                </Pressable>
                <Pressable style={style.iconReactionStyle}>
                  <Image
                    source={require("../../../assets/img/IconImage/grinning-face.png")}
                    style={{ width: 25, height: 25 }}
                  />
                </Pressable>
                <Pressable style={style.iconReactionStyle}>
                  <Image
                    source={require("../../../assets/img/IconImage/in-love.png")}
                    style={{ width: 25, height: 25 }}
                  />
                </Pressable>
              </View>
            )}
          </View>
        </ImageBackground>
        <StatusBar style="auto" />
      </View>
    </KeyboardAvoidingView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    height: "100%",
    backgroundColor: "white",
  },
  headerStoryDetail: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    height: "80",
    alignItems: "center",
  },
  iconReactionStyle: {
    width: 30,
    height: 25,
    marginHorizontal: 8,
  },
  slideContainer: {
    position: "relative",
    width: "100%",
    flexDirection: "row",
    gap: 3,
  },
  sliderTrack: {
    height: 3,
    backgroundColor: "#7e7e7e",
    borderRadius: 10,
    overflow: "hidden",
    alignSelf: "center",
  },
  sliderThumb: {
    height: "100%",
    backgroundColor: "white",
    borderRadius: 10,
  },
});

export default StoryDetail;
