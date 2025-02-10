import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  StatusBar,
  Platform,
  Pressable,
  FlatList,
  Animated,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import FeatherIcon from "react-native-vector-icons/Feather";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { NotificationItem } from "../../components";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";

const Notification = ({ navigation }) => {
  // data demo list notification
  const dataNotifications = [
    {
      id: 1,
      avatarUser:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR94u0EyhIYQ35WVzV0LSlxZ0Ozv9tMqfzewA&s",
      username: "Thu Hà Cầu Lông",
      description: "15 ảnh",
      createAt: "11 giấy trước",
      newImagePost:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR94u0EyhIYQ35WVzV0LSlxZ0Ozv9tMqfzewA&s",
      typeNotify: "post",
      readStatus: true,
    },
    {
      id: 2,
      avatarUser:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR94u0EyhIYQ35WVzV0LSlxZ0Ozv9tMqfzewA&s",
      username: "Thu Hà Cầu Lông",
      description: "bình luận",
      createAt: "11 giấy trước",
      newImagePost: null,
      typeNotify: "comment",
      readStatus: false,
    },
  ];

  const [isShowModal, setIsShowModal] = useState(false);
  const slidingAnimation = useRef(new Animated.Value(300)).current;
  const snapPoints = useMemo(() => ["30%"], []);

  const [optionNotify, setOptionNotify] = useState({
    notifyNewAction: true,
    notNotifyNewAction: false,
    notifyNewActionWithExcepted: false,
  });

  const handleActiveOptionNotify = (name) => {
    setOptionNotify({
      notifyNewAction: name === "notifyNewAction",
      notNotifyNewAction: name === "notNotifyNewAction",
      notifyNewActionWithExcepted: name === "notifyNewActionWithExcepted",
    });
  };

  const renderOpenModal = () => {
    setIsShowModal(true);
    Animated.timing(slidingAnimation, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  const renderCloseModal = () => {
    Animated.timing(slidingAnimation, {
      toValue: 300,
      duration: 600,
      useNativeDriver: true,
    }).start(() => setIsShowModal(false));
  };

  const renderUIModalSetting = () => {
    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={isShowModal}
        onRequestClose={() => renderCloseModal()}
      >
        <KeyboardAvoidingView
          style={{
            flex: 1,
          }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <GestureHandlerRootView style={styles.containerModal}>
            <TouchableWithoutFeedback onPress={() => renderCloseModal()}>
              <View style={styles.overlayBackground}>
                <Animated.View
                  style={[
                    { height: "100%" },
                    {
                      transform: [{ translateY: slidingAnimation }],
                    },
                  ]}
                >
                  <BottomSheet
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
                      <View
                        style={{
                          width: "100%",
                          height: 35,
                          alignItems: "center",
                          borderBottomColor: "#eeeeee",
                          borderBottomWidth: 1,
                        }}
                      >
                        <Text style={{ fontSize: 17, fontWeight: 700 }}>
                          Báo hoạt động nhật ký mới của bạn bè
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.itemInModal}
                        onPress={() =>
                          handleActiveOptionNotify("notifyNewAction")
                        }
                      >
                        <Text style={styles.textOfItem}>Báo hoạt động mới</Text>
                        {optionNotify.notifyNewAction && (
                          <View style={{ width: "10%", alignItems: "center" }}>
                            <FontAwesome6Icon
                              name="check"
                              size={20}
                              color={"#77a8e0"}
                            />
                          </View>
                        )}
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
                          handleActiveOptionNotify("notNotifyNewAction")
                        }
                      >
                        <Text style={styles.textOfItem}>
                          Không báo hoạt động mới
                        </Text>
                        {optionNotify.notNotifyNewAction && (
                          <View style={{ width: "10%", alignItems: "center" }}>
                            <FontAwesome6Icon
                              name="check"
                              size={20}
                              color={"#77a8e0"}
                            />
                          </View>
                        )}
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
                          handleActiveOptionNotify(
                            "notifyNewActionWithExcepted"
                          )
                        }
                      >
                        <Text style={styles.textOfItem}>
                          Báo hoạt động mới, ngoại trừ...
                        </Text>
                        {optionNotify.notifyNewActionWithExcepted && (
                          <View style={{ width: "10%", alignItems: "center" }}>
                            <FontAwesome6Icon
                              name="check"
                              size={20}
                              color={"#77a8e0"}
                            />
                          </View>
                        )}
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
    <View style={styles.container}>
      {/** header */}
      <LinearGradient
        colors={["#0087fd", "#07a8f8"]}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 1, y: 0.8 }}
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            paddingTop: Platform.OS == "ios" ? 30 : 0,
          },
        ]}
      >
        <Pressable
          style={{
            width: "10%",
            alignItems: "center",
            height: "100%",
            justifyContent: "center",
          }}
          onPress={() => navigation.goBack("")}
        >
          <FontAwesome6Icon
            name="chevron-left"
            size={22}
            color={"white"}
            style={{ textAlign: "center" }}
          />
        </Pressable>
        <Text style={{ fontSize: 18, color: "white", width: "80%" }}>
          Thông báo mới
        </Text>
        <Pressable
          style={{ width: "10%", alignItems: "center" }}
          onPress={renderOpenModal}
        >
          <FeatherIcon
            name="settings"
            size={22}
            color={"white"}
            style={{ textAlign: "center" }}
          />
        </Pressable>
      </LinearGradient>
      <View style={{ width: "100%", flex: 1, backgroundColor: "white" }}>
        {/** NotificationItem */}
        <FlatList
          style={{ backgroundColor: "white", width: "100%", minHeight: "100%" }}
          data={dataNotifications}
          renderItem={({ item }) => (
            <NotificationItem
              avatarUser={item.avatarUser}
              username={item.username}
              description={item.description}
              createAt={item.createAt}
              newImagePost={item.newImagePost}
              typeNotify={item.typeNotify}
              readStatus={item.readStatus}
              navigation={navigation}
            />
          )}
          keyExtractor={(item) => item.id}
        />
      </View>
      {renderUIModalSetting()}
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    height: "100%",
  },
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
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
    height: 45,
    flexDirection: "row",
    alignItems: "center",
  },
  textOfItem: {
    fontSize: 17,
    fontWeight: 400,
    width: "90%",
  },
});

export default Notification;
