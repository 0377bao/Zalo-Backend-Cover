import React, { useRef, useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  Pressable,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Modal,
  Animated,
  Dimensions,
  Easing,
} from "react-native";
import {
  GlobalHeader,
  PostItem,
  StatusBarIOS,
  StoryItem,
} from "../../components";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import { Video, Audio } from "expo-av";
import Notification from "../Notification/Notification";

const TimeLine = ({ route, navigation }) => {
  const [optionPost, setOptionPost] = useState([
    {
      id: 1,
      name: "Ảnh",
      icon: "image",
      linkScreen: "",
      color: "#16d680",
    },
    {
      id: 2,
      name: "Video",
      icon: "video",
      linkScreen: "",
      color: "#f623c7",
    },
    {
      id: 3,
      name: "Album",
      icon: "images",
      linkScreen: "",
      color: "#087ffd",
    },
    {
      id: 4,
      name: "Kỷ niệm",
      icon: "clock-rotate-left",
      linkScreen: "",
      color: "#f47300",
    },
  ]);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const maxWidthScreen = Dimensions.get("screen").width;
  const animatedSlide = useRef(new Animated.Value(maxWidthScreen)).current;

  const handlePressStory = () => {
    navigation.navigate("Story");
  };

  // data story
  const dataStory = [
    {
      id: 1,
      username: "Sunny Thousand",
      avatar:
        "https://media.wired.com/photos/598e35fb99d76447c4eb1f28/master/pass/phonepicutres-TA.jpg",
      picturePost:
        "https://plus.unsplash.com/premium_photo-1669218057891-c79da315d253?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8YW1hemluZyUyMHBpY3R1cmV8ZW58MHx8MHx8fDA%3D",
    },
    {
      id: 2,
      username: "John Smith",
      avatar:
        "https://media.wired.com/photos/598e35fb99d76447c4eb1f28/master/pass/phonepicutres-TA.jpg",
      picturePost:
        "https://cdn.pixabay.com/photo/2024/05/26/10/15/bird-8788491_1280.jpg",
    },
    {
      id: 3,
      username: "Marry Cutie",
      avatar:
        "https://media.wired.com/photos/598e35fb99d76447c4eb1f28/master/pass/phonepicutres-TA.jpg",
      picturePost:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCp2lPIbDXdptzb5irKeKwwn7vXCjASbzRGg&s",
    },
  ];

  // animation for modal notify
  const slideXAnimation = animatedSlide.interpolate({
    inputRange: [0, 1],
    outputRange: [maxWidthScreen, 0],
  });

  // open modal
  const renderAnimationOpenModal = () => {
    setShowNotifyModal(true);
    Animated.timing(animatedSlide, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  // close modal
  const renderAnimationCloseModal = () =>
    Animated.timing(animatedSlide, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start(() => setShowNotifyModal(false));

  return (
    <View style={styles.container}>
      <StatusBarIOS />
      {/** Header */}
      <GlobalHeader
        route={{ name: "timeline" }}
        navigation={navigation}
        openModal={renderAnimationOpenModal}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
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
            <Pressable
              style={{ flex: 1 }}
              onPress={() => navigation.navigate("Post")}
            >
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
                key={item.id}
                style={{
                  width: "24%",
                  height: 30,
                  backgroundColor: "#f5f5f5",
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 4,
                }}
              >
                <FontAwesome6 name={item.icon} size={15} color={item.color} />
                <Text style={{ fontSize: 14 }}>{item.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View
          style={{ height: 10, width: "100%", backgroundColor: "#f3f3f3" }}
        ></View>
        <View style={styles.memoryContainer}>
          <View style={{ width: "100%", paddingTop: 10 }}>
            <Text style={{ fontSize: 15, fontWeight: "bold" }}>
              Khoảnh khắc
            </Text>
          </View>
          <View style={{ width: "100%", marginVertical: 8, height: "90%" }}>
            <FlatList
              data={dataStory}
              renderItem={({ item }) => (
                <StoryItem
                  key={item.id}
                  item={item}
                  onPress={() =>
                    navigation.navigate("StoryDetail", {
                      data: item,
                    })
                  }
                />
              )}
              keyExtractor={(item) => item.id}
              horizontal={true}
              scrollEnabled={false}
            />
          </View>
        </View>
        <View
          style={{ height: 10, width: "100%", backgroundColor: "#f3f3f3" }}
        ></View>
        <View style={{ flex: 1, backgroundColor: "white" }}>
          <PostItem navigation={navigation} />
          <View
            style={{ height: 10, width: "100%", backgroundColor: "#f3f3f3" }}
          ></View>
          <PostItem />
          <View
            style={{ height: 10, width: "100%", backgroundColor: "#f3f3f3" }}
          ></View>
          <PostItem />
          <View
            style={{ height: 10, width: "100%", backgroundColor: "#f3f3f3" }}
          ></View>
          <PostItem />
        </View>
      </ScrollView>
      <StatusBar style="auto" />
      <Modal
        visible={showNotifyModal}
        transparent={true}
        onRequestClose={renderAnimationCloseModal}
      >
        <Animated.View
          style={{
            width: "100%",
            height: "100%",
            position: "absolute",
            top: 0,
            right: 0,
            left: 0,
            bottom: 0,
            backgroundColor: "white",
            transform: [{ translateX: slideXAnimation }],
          }}
        >
          <Notification onClose={renderAnimationCloseModal} />
        </Animated.View>
      </Modal>
    </View>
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
    height: 130,
    backgroundColor: "white",
    paddingHorizontal: 15,
  },
  memoryContainer: {
    paddingHorizontal: 15,
    height: 210,
    backgroundColor: "white",
  },
});

export default TimeLine;
