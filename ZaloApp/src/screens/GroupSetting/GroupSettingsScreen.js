import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Platform,
  Image,
  Modal,
  Alert,
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
import * as ImagePicker from "expo-image-picker";
import { useSocket } from "../../context/SocketProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosConfig from "../../utilities/axios";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../../utilities/axios";
import { getListChatUser } from "../../configs";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  initChatItem,
  removeConversation,
  removeMemberInGroup,
  updateAvatarGroup,
  updateBackground,
  updateNameGroup,
} from "../../redux/slice/ChatReducer";

function MenuItem({ title, color = "#000", otherItem = "", onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Text style={[styles.menuText, { color }]}>
        {title} {otherItem ? `(${otherItem})` : otherItem}
      </Text>
    </TouchableOpacity>
  );
}

function MenuSwitch({ title }) {
  const [value, setValue] = React.useState(false);
  return (
    <View style={styles.menuItem}>
      <Text style={styles.menuText}>{title}</Text>
      <Switch value={value} onValueChange={setValue} />
    </View>
  );
}

export default function GroupSettingsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const socket = useSocket();
  //const { item } = route.params;
  const item = useSelector((state) => state.chatSlice.chatItem);
  const user = useSelector((state) => state.userSlice.value);

  const [chooseAvatar, setChooseAvatar] = useState(false);
  const [userParsed, setUserParsed] = useState(null);
  const [hideTransferOptions, setHideTransferOptions] = useState(false);
  const [renameModalGroupVisible, setRenameModalGroupVisible] = useState(false);
  const [renameGroupName, setRenameGroupName] = useState("");
  const [nameChatChanged, setNameChatChanged] = useState(item.nameChat);
  const [background, setBackground] = useState("");

  const [isApprovalEnabled, setIsApprovalEnabled] = useState(() =>
    item.type == "public" ? false : true
  );

  const toggleSwitch = async () => {
    setIsApprovalEnabled((previousState) => !previousState);
    const typeChat = item.type == "public" ? "private" : "public";
    try {
      const res = await axiosConfig(user.accessToken).post(
        `/chat-service/api/chat/update-type-chat/${user.userID}`,
        {
          chatID: item.chatID,
          type: typeChat,
          phoneSender: user.phone,
        }
      );
      if (res.data.status == "OK") {
        dispatch(
          updateTypeConversation({
            chatID: item.chatID,
            updateAt: res.data.chatUpdate.updateAt,
            createAt: res.data.chatUpdate.createAt,
            type: res.data.chatUpdate.type,
          })
        );
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const userData = await AsyncStorage.getItem("userCurrent");
        if (userData) {
          const parsedUserData = JSON.parse(userData);
          setUserParsed(parsedUserData);
          // await getListChatUser(parsedUserData.phone, dispatch);
        }
      } catch (error) {
        console.error("Error fetching user data from AsyncStorage:", error);
      }
    })();
  }, []);

  useEffect(() => {
    const handleListenUpdateBackground = ({ chat }) => {
      dispatch(
        updateBackground({ chatID: chat.chatID, background: chat.background })
      );
    };

    socket.on("background chat has been updated", handleListenUpdateBackground);

    return () => {
      socket.off(
        "background chat has been updated",
        handleListenUpdateBackground
      );
    };
  }, []);

  useEffect(() => {
    if (userParsed && item) {
      const isLeader = item.phoneLeader === userParsed.phone;
      setHideTransferOptions(!isLeader);
    }
  }, [userParsed, item]);

  const handleRenameGroup = () => {
    socket.emit("update name group", {
      userID: userParsed.userID,
      token: userParsed?.accessToken,
      chatID: item.chatID,
      name: renameGroupName,
      phoneSender: userParsed.phone,
    });
    setNameChatChanged(renameGroupName);
    dispatch(
      updateNameGroup({ chatId: item.chatID, nameChat: renameGroupName })
    );
    setRenameModalGroupVisible(false);
  };

  const handleChooseAvatarGroup = async () => {
    const image = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: true,
      selectionLimit: 21,
    });
    if (!image.canceled) {
      const file = {
        uri: image.assets[0].uri,
        name: image.assets[0].fileName || "photo.jpg",
        type: image.assets[0].mimeType || "image/jpeg",
      };
      const formData = new FormData();
      formData.append("image", file);
      try {
        const response = await axios.post(
          `${BASE_URL}/storage-service/api/image/post-image`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        if (response.data.status === "OK") {
          socket.emit("update avatar group", {
            userID: userParsed.userID,
            token: userParsed?.accessToken,
            chatID: item.chatID,
            avatar: response.data.imageUrl,
            phoneSender: userParsed.phone,
          });
          dispatch(
            updateAvatarGroup({
              chatId: item.chatID,
              avatar: response.data.imageUrl,
            })
          );
          setChooseAvatar(response.data.imageUrl);
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }
  };

  const handleChooseBackgroundGroup = async () => {
    const image = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: true,
      selectionLimit: 21,
    });
    if (!image.canceled) {
      const file = {
        uri: image.assets[0].uri,
        name: image.assets[0].fileName || "photo.jpg",
        type: image.assets[0].mimeType || "image/jpeg",
      };
      const formData = new FormData();
      formData.append("image", file);
      try {
        const res = await axios.post(
          `${BASE_URL}/storage-service/api/image/post-image`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        if (res.data.status == "OK") {
          socket.emit("update background group", {
            userID: userParsed.userID,
            token: userParsed.accessToken,
            chatID: item.chatID,
            background: res.data.imageUrl,
            phoneSender: user.phone,
          });
          setBackground(res.data.imageUrl);
        }
      } catch (err) {
        console.log("update background", err);
      }
    }
  };

  const handleLeaveTheChat = () => {
    if (user.phone == item.phoneLeader) {
      Alert.alert(
        "Thông báo",
        "Vui lòng chọn nhóm trưởng khác trước khi bạn rời nhóm"
      );
      return;
    } else {
      socket.emit("leave the chat", {
        phoneSender: user.phone,
        chatID: item.chatID,
        userID: user.userID,
        token: userParsed?.accessToken,
      });
      dispatch(removeConversation({ chatID: item.chatID }));
      // dispatch(
      //   removeMemberInGroup({ chatID: item.chatID, phoneRemove: user.phone })
      // );
      navigation.navigate("Tab");
    }
  };

  const handleDeleteGroup = () => {
    socket.emit("delete chat", {
      phoneSender: user.phone,
      chatID: item.chatID,
      userID: user.userID,
      token: userParsed?.accessToken,
    });
    dispatch(removeConversation({ chatID: item.chatID }));
    navigation.navigate("Tab");
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.navigate("Chat", { item, background })}
        >
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Tùy chọn</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.profileSection}>
          <TouchableOpacity onPress={handleChooseAvatarGroup}>
            <View style={styles.avatar}>
              <Image
                style={{ width: 72, height: 72, borderRadius: 36 }}
                source={{
                  uri:
                    chooseAvatar ||
                    item?.avatar ||
                    "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                }}
              />
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setRenameModalGroupVisible(true)}>
            <Text style={styles.groupName}>
              {nameChatChanged || "Đặt tên nhóm"} ✎
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>

        <View style={styles.iconRow}>
          <TouchableOpacity style={styles.icon}>
            <Text>🔍 Tìm tin nhắn</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.icon}
            onPress={() => navigation.navigate("AddMember")}
          >
            <Text>➕ Thêm thành viên</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.icon}
            onPress={handleChooseBackgroundGroup}
          >
            <Text>🎨 Đổi hình nền</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.icon}>
            <Text>🔕 Tắt thông báo</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.menu}>
          {/* <MenuItem title="Thêm mô tả nhóm" /> */}
          {/* <MenuItem title="Ảnh, file, link" /> */}
          {/* <MenuItem title="Lịch nhóm" /> */}
          {/* <MenuItem title="Tin nhắn đã ghim" /> */}
          {/* <MenuItem title="Bình chọn" /> */}
          {/* <MenuItem title="Cài đặt nhóm" /> */}
          <MenuItem
            title="Xem thành viên"
            otherItem={item.member.length}
            onPress={() =>
              navigation.navigate("ListMember", {
                item,
              })
            }
          />
          {!hideTransferOptions && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() =>
                navigation.navigate("Approve", {
                  user: userParsed,
                })
              }
            >
              <Text style={styles.menuText}>Phê duyệt thành viên mới</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.menu}>
          {!hideTransferOptions && (
            <>
              <View style={styles.settingRow}>
                <Text style={styles.settingText}>Duyệt thành viên</Text>
                <Switch
                  trackColor={{ false: "#767577", true: "#81b0ff" }}
                  thumbColor={isApprovalEnabled ? "#007bff" : "#f4f3f4"}
                  onValueChange={toggleSwitch}
                  value={isApprovalEnabled}
                />
              </View>
              <Text style={styles.description}>
                Khi bật, yêu cầu tham gia phải được duyệt bởi trưởng hoặc phó
                nhóm
              </Text>
            </>
          )}
          {!hideTransferOptions && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                Alert.alert(
                  "Chuyển quyền trưởng nhóm",
                  "Người được chọn sẽ trở thành trưởng nhóm và có mọi quyền quản lý nhóm. Bạn sẽ mất quyền quản lý nhưng vẫn là một thành viên của nhóm. Hành động này không thể phục hồi.",
                  [
                    { text: "Hủy", style: styles.cancelButtonText },
                    {
                      text: "Tiếp tục",
                      onPress: () =>
                        navigation.navigate("TransferAdminScreen", { item }),
                      style: styles.continueButtonText,
                    },
                  ],
                  { cancelable: false }
                );
              }}
            >
              <Text style={[styles.menuText, { color: "#000" }]}>
                Chuyển quyền trưởng nhóm
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => handleLeaveTheChat()}
          >
            <Text style={[styles.menuText, { color: "red" }]}>Rời nhóm</Text>
          </TouchableOpacity>
          {!hideTransferOptions && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handleDeleteGroup()}
            >
              <Text style={[styles.menuText, { color: "red" }]}>
                Giải tán nhóm
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Modal
          animationType="slide"
          transparent={true}
          visible={renameModalGroupVisible}
          onRequestClose={() => setRenameModalGroupVisible(false)}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Đặt tên nhóm</Text>
              <TextInput
                style={styles.modalInput}
                onChangeText={(text) => setRenameGroupName(text)}
                placeholder="Nhập tên nhóm mới"
                value={renameGroupName}
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.buttonCancel]}
                  onPress={() => setRenameModalGroupVisible(false)}
                >
                  <Text style={styles.textStyle}>Hủy</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.buttonSave]}
                  onPress={handleRenameGroup}
                >
                  <Text style={styles.textStyle}>Lưu</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#0099FF",
    padding: 10,
    paddingLeft: 15,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    gap: 12,
    flexDirection: "row",
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "500",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  profileSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#eee",
    marginBottom: 8,
  },
  groupName: {
    fontSize: 16,
    fontWeight: "600",
  },
  iconRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    marginVertical: 12,
  },
  icon: {
    width: "45%",
    marginVertical: 6,
    backgroundColor: "#f1f1f1",
    textAlign: "center",
    padding: 10,
    borderRadius: 10,
  },
  menu: {
    marginTop: 10,
  },
  menuItem: {
    paddingVertical: 16,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  menuText: {
    fontSize: 16,
    flex: 1,
  },
  divider: {
    height: 20,
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: "90%", // Adjust width as needed
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  modalInput: {
    height: 40,
    width: "100%",
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  button: {
    borderRadius: 5,
    padding: 10,
    elevation: 2,
    minWidth: "40%",
  },
  buttonSave: {
    backgroundColor: "#2196F3",
  },
  buttonCancel: {
    backgroundColor: "#d3d3d3",
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  cancelButtonText: {
    color: "gray",
    fontWeight: "bold",
    fontSize: 16,
  },
  continueButtonText: {
    color: "red",
    fontWeight: "bold",
    fontSize: 16,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    padding: 12,
    borderRadius: 8,
  },
  settingText: {
    fontSize: 16,
    color: "#000",
  },
  description: {
    fontSize: 13,
    color: "#888",
    marginTop: 4,
  },
});
