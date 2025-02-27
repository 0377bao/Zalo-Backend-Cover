import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Image,
  Pressable,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
  Animated,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import AntDesignIcon from "react-native-vector-icons/AntDesign";
import { Modal } from "react-native";
import CommentList from "../CommentList/CommentList";
import ZocialIcon from "react-native-vector-icons/Zocial";
import Ionicons from "react-native-vector-icons/Ionicons";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";

const PostItem = ({ item, viewDetail, navigation }) => {
  const [like, setLike] = useState(false);
  const [isShowModal, setIsShowModal] = useState(false);
  const [input, setInput] = useState("");
  const maxHeightDevice = Dimensions.get("screen").height;
  const translateY = useRef(new Animated.Value(-300)).current;
  const inputRef = useRef();
  const sheetRef = useRef(null); // ref bottom sheet
  const snapPoints = useMemo(() => ["50%", "90%"], []);
  const [indexBottomSheet, setIndexBottomSheet] = useState(0);

  // handle snap points
  const handleChangeSnapPoints = useCallback((index) => {
    if (index == 0) {
      Keyboard.dismiss();
      setIndexBottomSheet(0);
    }
  }, []);

  // render bottom sheet
  const renderBottomSheet = () => {
    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={isShowModal}
        onRequestClose={() => renderAnimationCloseModal()}
      >
        <KeyboardAvoidingView
          style={{
            flex: 1,
          }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <GestureHandlerRootView style={styles.containerModal}>
            <TouchableWithoutFeedback
              onPress={() => renderAnimationCloseModal()}
            >
              <View style={styles.overlayBackground}>
                <Animated.View
                  style={[
                    { height: "100%" },
                    {
                      transform: [{ translateY: translateY }],
                    },
                  ]}
                >
                  <BottomSheet
                    ref={sheetRef}
                    index={indexBottomSheet}
                    snapPoints={snapPoints}
                    enableDynamicSizing={false}
                    onChange={handleChangeSnapPoints}
                    enablePanDownToClose={true}
                    onClose={() => setIsShowModal(false)}
                  >
                    <BottomSheetScrollView showsVerticalScrollIndicator={false}>
                      <View style={{ height: 10, width: "100%" }} />
                      <CommentList />
                      <CommentList />
                      <View style={{ height: 10, width: "100%" }} />
                    </BottomSheetScrollView>
                  </BottomSheet>
                  <View
                    style={[
                      styles.inputComment,
                      {
                        height: Platform.OS === "ios" ? 85 : 60,
                        paddingBottom: Platform.OS === "ios" ? 8 : 0,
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
                        style={{
                          width: "15%",
                          alignItems: "center",
                          height: 30,
                        }}
                      >
                        <ZocialIcon
                          name="foursquare"
                          size={22}
                          color={"#6e6e6e"}
                          style={{ textAlign: "center" }}
                        />
                      </TouchableOpacity>
                      <TextInput
                        ref={inputRef}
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
                        onFocus={() => setIndexBottomSheet(1)}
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
                </Animated.View>
              </View>
            </TouchableWithoutFeedback>
          </GestureHandlerRootView>
        </KeyboardAvoidingView>
      </Modal>
    );
  };

  const renderAnimationOpenModal = () => {
    setIsShowModal(true);

    Animated.timing(translateY, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  const renderAnimationCloseModal = () => {
    Animated.timing(translateY, {
      toValue: maxHeightDevice,
      duration: 600,
      useNativeDriver: true,
    }).start(() => setIsShowModal(false));
  };

  return (
    <View style={styles.container}>
      {/** Header Post */}
      <View style={styles.headerPost}>
        <View
          style={{
            width: "90%",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <View style={{ width: 50, height: 50, borderRadius: 25 }}>
            <Image
              source={{
                uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvZr3ZgReTYWifTT4rRFIl4h506L_mViQRAQ&s",
              }}
              style={{ width: "100%", height: "100%", borderRadius: 25 }}
            />
          </View>
          <Pressable
            style={{ width: "80%" }}
            onPress={() => {
              return (
                navigation != undefined &&
                navigation.navigate("PostDetail", {
                  data: item,
                })
              );
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "bold" }}>Thúy Diễm </Text>
            <Text style={{ fontSize: 14, color: "#6e6e6e" }}>19 giờ</Text>
          </Pressable>
        </View>
        {viewDetail ? (
          <></>
        ) : (
          <Pressable
            style={{
              width: "10%",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FontAwesome6Icon name="ellipsis" size={15} />
          </Pressable>
        )}
      </View>

      {/** Caption */}
      <Pressable
        style={styles.caption}
        onPress={() => {
          return (
            navigation != undefined &&
            navigation.navigate("PostDetail", {
              data: item,
            })
          );
        }}
      >
        <Text style={{ fontSize: 16, lineHeight: 24, textAlign: "justify" }}>
          Hôm nay trời thật đẹp tôi muốn đi dạo và chả muốn làm gì cả. Cuốc sống
          chỉ thế thôi nên tận hưởng nó 1 cách vui tươi nhất.
        </Text>
        {viewDetail ? (
          <></>
        ) : (
          <Pressable
            style={{ marginVertical: 5 }}
            onPress={() => {
              navigation.navigate("PostDetail", {
                data: item,
              });
            }}
          >
            <Text style={{ fontSize: 15, color: "#6e6e6e" }}>Xem thêm...</Text>
          </Pressable>
        )}
      </Pressable>

      {/** Picture post */}
      <View style={styles.picturePost}>
        <Image
          source={{
            uri: "https://media.wired.com/photos/598e35fb99d76447c4eb1f28/master/pass/phonepicutres-TA.jpg",
          }}
          style={{ width: "100%", height: "100%" }}
        />
      </View>

      {/** Reaction */}
      <View style={styles.reaction}>
        <View
          style={{
            width: "45%",
            height: 35,
            borderRadius: 20,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#f7f7f7",
          }}
        >
          <TouchableOpacity
            style={{
              width: "60%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
            onPress={() => setLike(!like)}
          >
            <View style={{ width: "25%" }}>
              {like && (
                <Image
                  source={require("../../../assets/img/IconImage/heart.png")}
                  style={{ width: 22, height: 22 }}
                />
              )}
              {!like && (
                <FontAwesome6Icon name="heart" size={20} color={"#5e5e5e"} />
              )}
            </View>

            <Text style={{ fontSize: 15, color: "#575757", fontWeight: 600 }}>
              Thích
            </Text>
          </TouchableOpacity>
          <View
            style={{ width: 1, height: "80%", backgroundColor: "#dedede" }}
          />
          <View
            style={{
              width: "40%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Image
              source={require("../../../assets/img/IconImage/heart_small.png")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={{ fontSize: 15, color: "#575757", fontWeight: 600 }}>
              6
            </Text>
          </View>
        </View>
        {viewDetail ? (
          <></>
        ) : (
          <>
            <TouchableOpacity
              style={{
                width: 50,
                height: 35,
                backgroundColor: "#f7f7f7",
                borderRadius: 15,
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 15,
              }}
              onPress={() => {
                renderAnimationOpenModal();
              }}
            >
              <AntDesignIcon
                name="message1"
                size={20}
                color={"#575757"}
                style={{ textAlign: "center" }}
              />
            </TouchableOpacity>
            {renderBottomSheet()}
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: "white",
    marginBottom: 10,
  },
  headerPost: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    height: 65,
    paddingHorizontal: 15,
    backgroundColor: "white",
  },
  caption: {
    backgroundColor: "white",
    paddingHorizontal: 15,
  },
  picturePost: {
    width: "100%",
    height: 330,
    backgroundColor: "white",
  },
  reaction: {
    width: "100%",
    height: 60,
    backgroundColor: "white",
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  containerModal: {
    flex: 1,
    position: "relative",
  },
  overlayBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  inputComment: {
    width: "100%",
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#dddddd",
    alignItems: "center",
    backgroundColor: "white",
    position: "absolute",
    bottom: 0,
  },
});

export default PostItem;
