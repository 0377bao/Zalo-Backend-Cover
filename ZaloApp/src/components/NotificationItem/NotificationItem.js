import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  StatusBar,
  Platform,
  Pressable,
  Animated,
  Dimensions,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import IoniconsIcon from "react-native-vector-icons/Ionicons";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";

const NotificationItem = ({
  typeNotify,
  avatarUser = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR94u0EyhIYQ35WVzV0LSlxZ0Ozv9tMqfzewA&s",
  username = "Thu Hà Cầu Lông",
  createAt = "11 giây trước",
  description,
  newImagePost = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR94u0EyhIYQ35WVzV0LSlxZ0Ozv9tMqfzewA&s",
  readStatus = false,
  navigation,
}) => {
  const [isDeleted, setIsDeleted] = useState(false);
  const [isReadStatus, setIsReadStatus] = useState(readStatus);
  const handleStatusReadOfNotification = () => {
    if (!isReadStatus) {
      setIsReadStatus(true);
      // transfer to the post
      navigation.navigate("PostDetail");
      // update the status of the notification by api backend
    } else {
      navigation.navigate("PostDetail");
    }
  };

  const sheetRef = useRef(null); // ref bottom sheet notification
  const [isShowModal, setIsShowModal] = useState(false);
  const snapPoints = useMemo(() => ["20%"], []);
  const translateY = useRef(new Animated.Value(300)).current;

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
      toValue: 300,
      duration: 600,
      useNativeDriver: true,
    }).start(() => setIsShowModal(false));
  };

  const renderOptionModalNotificationItem = (username) => {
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
                    index={0}
                    snapPoints={snapPoints}
                    enableDynamicSizing={false}
                    enablePanDownToClose={true}
                    onClose={() => setIsShowModal(false)}
                  >
                    <View
                      style={{
                        flex: 1,
                        paddingHorizontal: 20,
                      }}
                    >
                      <TouchableOpacity
                        style={styles.itemInModal}
                        onPress={() => {
                          console.log("Delete notification");
                          setIsDeleted(true);
                          // call api to delete notification
                        }}
                      >
                        <View style={{ width: "10%", alignItems: "center" }}>
                          <FontAwesome6Icon
                            name="trash"
                            size={20}
                            color={"#7d7d7d"}
                          />
                        </View>
                        <Text style={styles.textOfItem}>Xóa thông báo</Text>
                      </TouchableOpacity>
                      <View
                        style={{
                          width: "86%",
                          height: 1,
                          backgroundColor: "#eeeeee",
                          alignSelf: "flex-end",
                          marginVertical: 5,
                        }}
                      />
                      <TouchableOpacity
                        style={styles.itemInModal}
                        onPress={() =>
                          console.log("Stop receiving notifications")
                        }
                      >
                        <View style={{ width: "10%", alignItems: "center" }}>
                          <FontAwesome6Icon
                            name="bell-slash"
                            size={20}
                            color={"#7d7d7d"}
                          />
                        </View>
                        <Text style={styles.textOfItem}>
                          Ngừng nhận thông báo về hoạt động của {username}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </BottomSheet>
                </Animated.View>
              </View>
            </TouchableWithoutFeedback>
          </GestureHandlerRootView>
        </KeyboardAvoidingView>
      </Modal>
    );
  };

  return (
    <>
      {!isDeleted && (
        <TouchableOpacity
          style={[
            styles.container,
            {
              backgroundColor: isReadStatus == true ? "white" : "#e4f2fb",
            },
          ]}
          onPress={handleStatusReadOfNotification}
        >
          <View style={{ position: "relative", width: 60, height: 60 }}>
            <View style={{ width: 50, height: 50, borderRadius: 25 }}>
              <Image
                source={{
                  uri: `${avatarUser}`,
                }}
                style={{ width: "100%", height: "100%", borderRadius: 25 }}
              />
            </View>
            {typeNotify == "comment" && (
              <View
                style={[
                  styles.imageGroup,
                  {
                    backgroundColor: "#f79652",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="message-processing-outline"
                  size={20}
                  color={"white"}
                  style={{ textAlign: "center" }}
                />
              </View>
            )}
            {typeNotify === "post" && (
              <View
                style={[
                  styles.imageGroup,
                  {
                    backgroundColor: "#67d58c",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="image"
                  size={20}
                  color={"white"}
                  style={{ textAlign: "center" }}
                />
              </View>
            )}
          </View>
          <View style={styles.content}>
            <View style={{ width: "80%" }}>
              <Text style={{ fontSize: 16, textAlign: "justify" }}>
                <Text style={{ fontSize: 16, fontWeight: 700 }}>
                  {username}
                </Text>{" "}
                {typeNotify === "post" ? "vừa đăng" : "trả lời"}{" "}
                <Text style={{ fontSize: 16, fontWeight: 700 }}>
                  {description}
                </Text>{" "}
                vào nhật ký sau một thời gian
              </Text>
              <Text
                style={{
                  color: isReadStatus == true ? "#b8c1c6" : "#206eb0",
                  fontSize: 14,
                  marginTop: 4,
                }}
              >
                {createAt}
              </Text>
            </View>
            {newImagePost != null && (
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 5,
                }}
              >
                <Image
                  source={{
                    uri: `${newImagePost}`,
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: 5,
                    marginTop: 10,
                  }}
                />
              </View>
            )}
          </View>
          <Pressable
            style={{
              width: "8%",
              alignItems: "flex-end",
              height: "100%",
              justifyContent: "flex-start",
            }}
            onPress={() => renderAnimationOpenModal()}
          >
            <FontAwesome6Icon
              name="ellipsis"
              size={22}
              style={{ textAlign: "center", marginTop: 8 }}
              color={"#878c90"}
            />
          </Pressable>
        </TouchableOpacity>
      )}
      {renderOptionModalNotificationItem(username)}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 100,
    maxHeight: 130,
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 15,
    paddingVertical: 5,
    justifyContent: "space-between",
  },
  content: {
    width: "75%",
    paddingHorizontal: 5,
    flexDirection: "row",
    gap: 14,
  },
  imageGroup: {
    position: "absolute",
    bottom: 5,
    right: 5,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "white",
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
  itemInModal: {
    width: "100%",
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
  },
  textOfItem: {
    fontSize: 17,
    fontWeight: 400,
    marginLeft: 15,
    width: "90%",
  },
});

export default NotificationItem;
