import React, { useState, useRef } from "react";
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



const ChatListItem = ({navigation}) => {
  const rowRefs = useRef({});

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [data, setData] = useState([
    {
      key: 1,
      name: "Cloud của tôi",
      lastMessage: "[Hình ảnh]",
      time: "20 phút",
      unread: 0,
      pinned: true,
      image: require("../../../assets/img/ChatList/MyCloud/My_Cloud_Avt-removebg-preview.png"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: true,
      numOfImage: 2,
      numOfVideo: 1,
    },
    {
      key: 2,
      name: "User 1",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "10 giờ",
      unread: 1,
      pinned: true,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 3,
      name: "User 2",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "10 giờ",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 4,
      name: "User 3",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "10 giờ",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 5,
      name: "User 5",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "21/22/23",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 6,
      name: "User 6",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "21/22/23",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 7,
      name: "User 7",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "21/22/23",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 8,
      name: "User 8",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "21/22/23",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },
    {
      key: 9,
      name: "User 9",
      lastMessage: "Lorem ipsum dolor sit ...",
      time: "21/22/23",
      unread: 1,
      pinned: false,
      image: require("../../../assets/img/Profile/Default profile.jpg"),
      coverImage: require('../../../assets/img/UserProfile/user_profile_bgExample.jpg'),
      autoUnread: false,
    },

  ]);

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
    const isSpecialItem = item.key === 1 || item.name === "Cloud của tôi";
    if (isSpecialItem) {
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
              gap: 5,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MaterialCommunityIcons
              name={item.pinned ? "pin-off" : "pin"}
              color={"#fff"}
              size={20}
            ></MaterialCommunityIcons>
            <Text style={{ color: "white" }}>
              {item.pinned ? "Bỏ ghim" : "Ghim"}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View
        style={{ flexDirection: "row", justifyContent: "flex-end", height: 80 }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#909398",
            padding: 15,
            gap: 5,
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => {
            setSelectedItem(item);
            setModalVisible(true);
          }}
        >
          <Feather name="more-horizontal" color={"#fff"} size={20}></Feather>
          <Text style={{ color: "white" }}>Thêm</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            backgroundColor: "#f40000",
            padding: 15,
            gap: 5,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Feather name="trash" color={"#fff"} size={20}></Feather>
          <Text style={{ color: "white" }}>Xóa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            handleMarkAsUnread(item.key);
            if (rowRefs.current[item.key] && rowRefs.current[item.key].close) {
              rowRefs.current[item.key].close();
            }
          }}
          style={{
            backgroundColor: "#1068fe",
            padding: 15,
            gap: 5,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Feather name="message-circle" color={"#fff"} size={20}></Feather>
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
    const isSpecialItem = item.key === 1 || item.name === "Cloud của tôi";
    return (
      <TouchableOpacity
        onPress={() => {
          setData((prev) =>
            prev.map((d) =>
              d.key === item.key ? { ...d, unread: 0, autoUnread: false } : d
            )
          );
          navigation.navigate("Chat", { item });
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
