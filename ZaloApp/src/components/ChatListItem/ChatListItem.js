import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Button,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TouchableWithoutFeedback,
  FlatList,
  LogBox,
  Modal,
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import SwipeableFlatList from "react-native-swipeable-list";
import Feather from "react-native-vector-icons/Feather";
LogBox.ignoreAllLogs();
import axiosConfig from "../../utilities/axios/index";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSocket } from "../../context/SocketProvider";
import { useFocusEffect } from "@react-navigation/native";

const ChatListItem = ({ navigation }) => {
  const rowRefs = useRef({});

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const cloudItem = {
    key: "cloud",
    name: "Cloud của tôi",
    lastMessage: "[Hình ảnh]",
    time: "Vừa xong",
    unread: 0,
    pinned: true,
    image: require("../../../assets/img/ChatList/MyCloud/My_Cloud_Avt-removebg-preview.png"),
    coverImage: require("../../../assets/img/UserProfile/user_profile_bgExample.jpg"),
    autoUnread: true,
    numOfImage: 2,
    numOfVideo: 1,
  };

  const [data, setData] = useState([
    // {
    //   key: 1,
    //   name: "Cloud của tôi",
    //   lastMessage: "[Hình ảnh]",
    //   time: "20 phút",
    //   unread: 0,
    //   pinned: true,
    //   image: require("../../../assets/img/ChatList/MyCloud/My_Cloud_Avt-removebg-preview.png"),
    //   coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
    //   autoUnread: true,
    //   numOfImage: 2,
    //   numOfVideo: 1,
    // },
  ]);

  const socket = useSocket();

  const fetchFriends = useCallback(async () => {
    try {
      const userJson = await AsyncStorage.getItem("userCurrent");
      const user = JSON.parse(userJson);
      // console.log("User:", user);

      const res = await axiosConfig(user.accessToken).get(
        `/chat-service/api/chat/get-group-chat/${user.phone}`
      );

      if (res.data.status === "OK" && Array.isArray(res.data.listChat)) {
        // console.log("Danh sách group chat:", res.data.listChat);

        const friendList = res.data.listChat.map((friend, index) => {
          const isCurrentUserSender = friend.member?.[0]?.phone === user.phone;

          const friendInfo = isCurrentUserSender
            ? friend.member?.[1]
            : friend.member?.[0];

          // console.log("ChatID:", friend.chatID);

          return {
            key: index + 1,
            name: friendInfo?.name,
            lastMessage:
              friend.listMessage?.[0]?.content || "Hãy bắt đầu trò chuyện!",
            time: friend.listMessage?.[0]?.time || "Vừa xong",
            unread: 0,
            pinned: false,
            image: { uri: friendInfo?.avatar || "default_uri" },
            coverImage: require("../../../assets/img/UserProfile/user_profile_bgExample.jpg"),
            autoUnread: false,
            isSender: isCurrentUserSender,
            userID: user.userID,
            chatID: friend.chatID,
            listMessage: friend.listMessage,
          };
        });

        setData([cloudItem, ...friendList]);
      }
    } catch (err) {
      console.log("Lỗi lấy danh sách bạn bè:", err.message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchFriends();
    }, [fetchFriends])
  );

  useEffect(() => {
    if (socket) {
      socket.on("accept friend request", () => {
        console.log("Bạn bè mới được chấp nhận");
        fetchFriends();
      });

      socket.on("There's an incoming message", (message) => {
        fetchFriends();
      });
    }

    // return () => {
    //   if (socket) socket.off("accept friend request");
    // };
  }, [socket]);

  const formatUTC7 = (time) => {
    const temp = new Date(time)
      .toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
      .split(",")[0];
    const [hour, minutes, second] = temp.split(":").map(Number);
    return `${hour}:${minutes > 10 ? minutes : "00"}`;
  };

  const handleMarkAsUnread = (itemKey) => {
    setData((prevData) =>
      prevData.map((item) =>
        item.key === itemKey ? { ...item, unread: 1, autoUnread: true } : item
      )
    );

    if (rowRefs.current[itemKey] && rowRefs.current[itemKey].close) {
      rowRefs.current[itemKey].close();
    }
  };

  const renderQuickActions = ({ item }) => {
    const isCloudItem = item.key === "cloud";

    if (isCloudItem) {
      return (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-end",
            height: 80,
          }}
        >
          <TouchableOpacity
            onPress={() => handlePinToggle(item.key)}
            style={{
              backgroundColor: "#6939cd",
              padding: 15,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MaterialCommunityIcons
              name={item.pinned ? "pin-off" : "pin"}
              color="#fff"
              size={20}
            />
            <Text style={{ color: "white" }}>
              {item.pinned ? "Bỏ ghim" : "Ghim"}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    // Với các item bạn bè (không phải Cloud)
    return (
      <View
        style={{ flexDirection: "row", justifyContent: "flex-end", height: 80 }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#909398",
            padding: 15,
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => {
            setSelectedItem(item);
            setModalVisible(true);
          }}
        >
          <Feather name="more-horizontal" color="#fff" size={20} />
          <Text style={{ color: "white" }}>Thêm</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#f40000",
            padding: 15,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Feather name="trash" color="#fff" size={20} />
          <Text style={{ color: "white" }}>Xóa</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleMarkAsUnread(item.key)}
          style={{
            backgroundColor: "#1068fe",
            padding: 15,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Feather name="message-circle" color="#fff" size={20} />
          <Text style={{ color: "white" }}>Chưa đọc</Text>
        </TouchableOpacity>
      </View>
    );
  };

  //   Bỏ ghim button
  const handlePinToggle = (itemKey) => {
    setData((prevData) =>
      prevData.map((item) =>
        item.key === itemKey ? { ...item, pinned: !item.pinned } : item
      )
    );
  };

  const renderItem = ({ item, navigation }) => {
    const isSpecialItem = item.key === "cloud";
    const isUnread = item.unread >= 1 || item.autoUnread;
  
    return (
      <TouchableOpacity
        onPress={async () => {
          setData((prev) =>
            prev.map((d) =>
              d.key === item.key ? { ...d, unread: 0, autoUnread: false } : d
            )
          );
  
          const userJson = await AsyncStorage.getItem("userCurrent");
          const user = JSON.parse(userJson);
  
          navigation.navigate("Chat", {
            item: {
              ...item,
              currentUserId: user.userID,
              chatID: item.chatID,
              listMessage: item.listMessage,
            },
          });
        }}
        ref={(ref) => (rowRefs.current[item.key] = ref)}
        style={[
          style.chatListItem,
          { backgroundColor: item.pinned ? "#f9f9f9" : "#fff" },
        ]}
      >
        {/* Avatar */}
        <View style={style.avatarContainer}>
          <Image style={style.avt} source={item.image}></Image>
        </View>
  
        {/* Chat Info */}
        <View style={style.chatInfoContainer}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: !isSpecialItem && isUnread ? "bold" : "normal",
            }}
          >
            {item.name}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: !isSpecialItem && isUnread ? "#000" : "#747373",
              fontWeight: !isSpecialItem && isUnread ? "bold" : "normal",
            }}
          >
            {item.lastMessage}
          </Text>
        </View>
  
        {/* Status */}
        <View style={style.statusContainer}>
          {/* Pin + Time */}
          <View style={style.pinIconAndTimeContainer}>
            <View
              style={{
                width: "30%",
                height: "100%",
                justifyContent: "flex-end",
                alignItems: "flex-start",
              }}
            >
              {item.pinned && (
                <MaterialCommunityIcons
                  name="pin"
                  size={20}
                  color="#747373"
                  style={{ transform: [{ rotate: "45deg" }] }}
                />
              )}
            </View>
            <View
              style={{
                width: "70%",
                height: "100%",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#747373" }}>{formatUTC7(item.time)}</Text>
            </View>
          </View>
  
          {/* Unread indicator */}
          <View style={style.nouContainer}>
            {!isSpecialItem && isUnread && (
              item.autoUnread ? (
                <View
                  style={[
                    style.numberUnreadSymbol,
                    { width: 10, height: 10, margin: 5, backgroundColor: "red" },
                  ]}
                />
              ) : (
                <View style={style.numberUnreadSymbol}>
                  <Text
                    style={{
                      color: "white",
                      fontSize: 15,
                      fontWeight: "bold",
                    }}
                  >
                    1
                  </Text>
                </View>
              )
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={style.chatListContainer}>
      <SwipeableFlatList
        scrollEnabled={false}
        data={data}
        renderItem={({ item }) => renderItem({ item, navigation })}
        renderQuickActions={renderQuickActions}
        //   maxSwipeDistance={data.some((item) => item.name === "Cloud của tôi") ? 80 : 220}
        maxSwipeDistance={210}
        keyExtractor={(item) => item.key.toString()}
        onSwipeableOpen={(rowItem) => {}}
        onSwipeableClose={(rowItem) => {
          if (rowItem.item.unread === 0) {
            if (
              rowRefs.current[rowItem.item.key] &&
              rowRefs.current[rowItem.item.key].close
            ) {
              rowRefs.current[rowItem.item.key].close();
            }
          }
        }}
      />

      <Modal
        transparent={true}
        animationType="slide"
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(!modalVisible);
        }}
      >
        <View style={style.modalContainer}>
          <View style={style.modalContent}>
            <TouchableOpacity
              onPress={() => {
                handlePinToggle(selectedItem.key);
                setModalVisible(false);
              }}
              style={style.modalButton}
            >
              <MaterialCommunityIcons
                name={
                  selectedItem && selectedItem.pinned
                    ? "pin-off-outline"
                    : "pin-outline"
                }
                size={20}
                color="#000"
              />
              <Text style={style.modalButtonText}>
                {selectedItem && selectedItem.pinned ? "Bỏ ghim" : "Ghim"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={style.modalButton}>
              <Feather name="bell-off" size={20} color="#000" />
              <Text style={style.modalButtonText}>Tắt thông báo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={style.modalButton}>
              <Feather name="folder" size={20} color="#000" />
              <Text style={style.modalButtonText}>Chuyển sang mục Khác</Text>
            </TouchableOpacity>
            <TouchableOpacity style={style.modalButton}>
              <Feather name="eye-off" size={20} color="#000" />
              <Text style={style.modalButtonText}>Ẩn</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ChatListItem;

const style = StyleSheet.create({
  chatListContainer: {
    flex: 1,
    width: "100%",
  },
  chatListItem: {
    height: 80,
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
    width: "45%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 5,
  },
  statusContainer: {
    width: "30%",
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
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: 300,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  modalButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    marginBottom: 10,
  },
  modalButtonText: {
    marginLeft: 10,
    fontSize: 18,
  },
});
