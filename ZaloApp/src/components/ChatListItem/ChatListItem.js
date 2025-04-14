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

const ChatListItem = ({navigation}) => {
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

      const res = await axiosConfig(user.accessToken).get(
        `/user-service/api/friend/getFriends/${user.userID}`
      );

      if (res.data.status === "OK" && Array.isArray(res.data.friends)) {
        const friendList = res.data.friends.map((friend, index) => ({
          key: index + 1,
          name: friend.name,
          lastMessage: friend.lastMessage || "Hãy bắt đầu trò chuyện!",
          time: friend.lastTime || "Vừa xong",
          unread: 0,
          pinned: false,
          image: { uri: friend.avatar },
          coverImage: require("../../../assets/img/UserProfile/user_profile_bgExample.jpg"),
          autoUnread: false,
          userID: friend.userID,
        }));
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
      socket.on("friend accepted", () => {
        console.log("Bạn bè mới được chấp nhận");
        fetchFriends();
      });
    }

    return () => {
      if (socket) socket.off("friend accepted");
    };
  }, [socket, fetchFriends]);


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
        <View style={{ flexDirection: "row", justifyContent: "flex-end", height: 80 }}>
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
      <View style={{ flexDirection: "row", justifyContent: "flex-end", height: 80 }}>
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
            recipientId: item.userID,     
          },
        });
      }}
        ref={(ref) => (rowRefs.current[item.key] = ref)}
        style={[
          style.chatListItem,
          { backgroundColor: item.pinned ? "#f9f9f9" : "#fff" },
        ]}
      >
        {/* Avatar Chat Here */}
        <View style={style.avatarContainer}>
          <Image style={style.avt} source={item.image}></Image>
        </View>

        {/* Chat Info Here */}

        <View style={style.chatInfoContainer}>
          <Text style={{ fontSize: 18 }}>{item.name}</Text>
          {item.unread >= 1 ? (
            <Text style={{ fontSize: 14, color: "#000" }}>
              {item.lastMessage}
            </Text>
          ) : (
            <Text style={{ fontSize: 14, color: "#747373" }}>
              {item.lastMessage}
            </Text>
          )}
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
                alignItems: "flex-start",
              }}
            >
              {item.pinned == true ? (
                <MaterialCommunityIcons
                  name="pin"
                  size={20}
                  color="#747373"
                  style={{ transform: [{ rotate: "45deg" }] }}
                />
              ) : null}
            </View>
            <View
              style={{
                width: "70%",
                height: "100%",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#747373" }}>{item.time}</Text>
            </View>
          </View>

          {/* Number of unread messages here */}
          <View style={style.nouContainer}>
            {item.unread >= 1 && !item.autoUnread ? (
              <View style={style.numberUnreadSymbol}>
                <Text
                  style={{ color: "white", fontSize: 15, fontWeight: "bold" }}
                >
                  1
                </Text>
              </View>
            ) : item.autoUnread ? (
              <View
                style={[
                  style.numberUnreadSymbol,
                  { width: 10, height: 10, margin: 5 },
                ]}
              ></View>
            ) : null}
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
