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
import { useSelector, useDispatch } from "react-redux";
import {
  decreaseNotify,
  initChatItem,
  markChatAsRead,
  resetNotifyCountChat,
  initChatList,
  pinOrUnPinChat,
  pinChat,
  unPinChat,
  hiddenChat,
} from "../../redux/slice/ChatReducer";

const ChatListItem = ({ navigation, data }) => {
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

  const dispatch = useDispatch();
  const chatList = useSelector((state) => state.chatSlice?.chatList || []);
  const chatItem = useSelector((state) => state.chatSlice?.chatItem || {});
  const [token, setToken] = useState({});
  const user = useSelector((state) => state.userSlice?.value);
  //const chatList = useSelector((state) => state.chatSlice.chatList);
  //console.log("trang chat list item", chatList);
  // console.log("📦 Chat item image:", chatList[4]?.image);

  //console.log("chat list", chatList.length)

  // useEffect(() => {
  //   const mergeReactionsFromStorage = async () => {
  //     try {
  //       const raw = await AsyncStorage.getItem("messageReactionsStatus");
  //       const storedReactions = raw ? JSON.parse(raw) : [];

  //       const userJson = await AsyncStorage.getItem("userCurrent");
  //       if (!userJson) {
  //         console.warn("❗ Không tìm thấy user trong AsyncStorage");
  //         return;
  //       }

  //       const user = JSON.parse(userJson);

  //       const mergedList = Array.isArray(chatList)
  //         ? chatList.map((chat) => {
  //             const updatedMessages = chat.listMessage.map((msg) => {
  //               const stored = storedReactions.find(
  //                 (r) => r.messageID === msg.messageID
  //               );
  //               return stored
  //                 ? {
  //                     ...msg,
  //                     reactions: stored.reactions || [],
  //                     hasReacted: stored.reactions?.some(
  //                       (r) => r.userID === user.userID
  //                     ),
  //                     reaction:
  //                       stored.reactions?.length > 0
  //                         ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
  //                         : null,
  //                   }
  //                 : msg;
  //             });

  //             return {
  //               ...chat,
  //               listMessage: updatedMessages,
  //             };
  //           })
  //         : [];
  //       const arrChatBePin = mergedList
  //         .filter((i) => i.pinned == true && i.isHidden == false)
  //         .sort((a, b) => {
  //           const timeA = new Date(a.timeLastRead || 0).getTime();
  //           const timeB = new Date(b.timeLastRead || 0).getTime();
  //           return timeB - timeA;
  //         });

  //       const arrChatNotPin = mergedList.filter(
  //         (i) => i.pinned == false && i.isHidden == false
  //       );
  //       dispatch(
  //         initChatList([...(arrChatBePin || []), ...(arrChatNotPin || [])])
  //       );
  //     } catch (err) {
  //       console.error("❌ Lỗi khi khôi phục reactions từ AsyncStorage:", err);
  //     }
  //   };

  //   mergeReactionsFromStorage();
  // }, []);

  useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem("userCurrent");
        const userParse = JSON.parse(userJson);
        setToken({
          accessToken: userParse.accessToken,
          refreshToken: userParse.refreshToken,
        });
      } catch (err) {
        console.log("Không lấy được thông tin user");
      }
    })();
  }, []);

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
            onPress={() => handlePinToggle(item.chatID)}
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
  const handlePinToggle = async (chatId) => {
    try {
      const res = await axiosConfig(token.accessToken).post(
        `/chat-service/api/userEffectChat/pin-chat/${user.userID}`,
        {
          chatID: chatId,
          phoneSender: user.phone,
        }
      );

      if (res.data.status == "OK") {
        dispatch(pinChat({ chatId }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleUnpinToggle = async (chatId) => {
    try {
      const res = await axiosConfig(token.accessToken).post(
        `/chat-service/api/userEffectChat/unPin-chat/${user.userID}`,
        {
          chatID: chatId,
          phoneSender: user.phone,
        }
      );

      if (res.data.status == "OK") {
        dispatch(unPinChat({ chatId }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleHiddenChat = async (chatId) => {
    try {
      const res = await axiosConfig(token.accessToken).post(
        `/chat-service/api/userEffectChat/hidden-chat/${user.userID}`,
        {
          chatID: chatId,
          phoneSender: user.phone,
        }
      );

      if (res.data.status == "OK") {
        dispatch(hiddenChat({ chatId }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  //useFocusEffect(useCallback(() => {}, []));

  const renderItem = ({ item, navigation }) => {
    const isSpecialItem = item.key === "cloud";
    const isUnread = item.unread >= 1 || item.autoUnread === true;
    const isRevoked = item.listMessage?.at(0)?.isMessageRevoke;
    const lastMessage = item.listMessage?.[0];
    const reactionCount = lastMessage?.reactions?.length || 0;

    // console.log(
    //   "✅ ChatListItem:",
    //   item.name,
    //   item.listMessage?.at(0)?.isMessageRevoke
    // );
    // console.log("Revoked:", isRevoked);

    // console.log("Chat:", item.name);
    // console.log("Unread:", item.unread);
    // console.log("Auto Unread:", item.autoUnread);

    return (
      <TouchableOpacity
        onPress={async () => {
          dispatch(markChatAsRead(item.chatID));
          dispatch(resetNotifyCountChat({ chatId: item.chatID }));
          const userJson = await AsyncStorage.getItem("userCurrent");
          const user = JSON.parse(userJson);
          dispatch(
            initChatItem({
              ...item,
              avatar: item.image.uri,
              currentUserId: user.userID,
              currentUserPhone: user.phone,
              chatID: item.chatID,
              listMessage: item.listMessage,
            })
          );
          navigation.navigate("Chat");
        }}
        ref={(ref) => (rowRefs.current[item.key] = ref)}
        style={[
          style.chatListItem,
          { backgroundColor: item.pinned ? "#f9f9f9" : "#fff" },
        ]}
      >
        {/* Avatar */}
        <View style={style.avatarContainer}>
          <Image
            style={style.avt}
            source={{
              uri:
                item?.image?.uri &&
                item.image.uri !== "null" &&
                item.image.uri.trim() !== ""
                  ? item.image.uri
                  : "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
            }}
          />
        </View>

        {/* Chat Info */}
        <View style={style.chatInfoContainer}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              fontSize: 18,
              fontWeight: !isSpecialItem && isUnread ? "500" : "normal",
              width: "100%",
            }}
          >
            <Text>{item.name}</Text>
          </Text>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              fontSize: 14,
              color: !isSpecialItem && isUnread ? "#000" : "#747373",
              width: "100%",
            }}
          >
            {isRevoked === false && item.listMessage.length > 0
              ? item.lastMessage
              : ""}
          </Text>
          {/* ❤️ Reaction count */}
          {/* {reactionCount > 0 && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
              <Image
                source={require("../../../assets/img/Icon/red-heart-svgrepo-com.png")}
                style={{ width: 16, height: 16 }}
              />
              <Text style={{ marginLeft: 4, fontSize: 12 }}>{reactionCount}</Text>
            </View>
          )} */}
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
                height: 35,
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#747373",
                  marginLeft: 0,
                  width: 100,
                  textAlign: "center",
                }}
              >
                {isSpecialItem
                  ? "Vừa xong"
                  : item.time == "Vừa xong"
                  ? "Vừa xong"
                  : formatUTC7(item.time)}
              </Text>
            </View>
          </View>

          {/* Unread indicator */}
          <View style={style.nouContainer}>
            {!isSpecialItem && item.unread > 0 && (
              <View style={style.numberUnreadSymbol}>
                <Text
                  style={{
                    color: "white",
                    fontSize: item.autoUnread ? 12 : 15,
                    fontWeight: "bold",
                  }}
                >
                  {item.unread}
                </Text>
              </View>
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
        data={[cloudItem, ...data]}
        renderItem={({ item }) => renderItem({ item, navigation })}
        renderQuickActions={renderQuickActions}
        //   maxSwipeDistance={data.some((item) => item.name === "Cloud của tôi") ? 80 : 220}
        maxSwipeDistance={210}
        keyExtractor={(item, index) => index.toString()}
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

      {selectedItem != null && (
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
              {selectedItem.pinned && (
                <TouchableOpacity
                  onPress={() => {
                    handleUnpinToggle(selectedItem.chatID);
                    setModalVisible(false);
                  }}
                  style={style.modalButton}
                >
                  <MaterialCommunityIcons
                    name={"pin-off-outline"}
                    size={20}
                    color="#000"
                  />
                  <Text style={style.modalButtonText}>Bỏ ghim</Text>
                </TouchableOpacity>
              )}
              {!selectedItem.pinned && (
                <TouchableOpacity
                  onPress={() => {
                    handlePinToggle(selectedItem.chatID);
                    setModalVisible(false);
                  }}
                  style={style.modalButton}
                >
                  <MaterialCommunityIcons
                    name={"pin-outline"}
                    size={20}
                    color="#000"
                  />
                  <Text style={style.modalButtonText}>Ghim</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={style.modalButton}>
                <Feather name="bell-off" size={20} color="#000" />
                <Text style={style.modalButtonText}>Tắt thông báo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={style.modalButton}>
                <Feather name="folder" size={20} color="#000" />
                <Text style={style.modalButtonText}>Chuyển sang mục Khác</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={style.modalButton}
                onPress={() => {
                  handleHiddenChat(selectedItem.chatID);
                  setModalVisible(false);
                }}
              >
                <Feather name="eye-off" size={20} color="#000" />
                <Text style={style.modalButtonText}>Ẩn</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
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
    width: "50%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 5,
  },
  statusContainer: {
    width: "25%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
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
    width: 40,
    height: "50%",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginLeft: 40,
  },
  numberUnreadSymbol: {
    backgroundColor: "red",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    width: 25,
    height: 20,
    margin: 5,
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
