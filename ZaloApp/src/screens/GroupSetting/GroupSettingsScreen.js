import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Platform,
  Image,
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

function MenuItem({ title, color = "#000", onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Text style={[styles.menuText, { color }]}>{title}</Text>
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

export default function GroupSettingsScreen({ navigation, route }) {
  const { item } = route.params;

  const [chooseAvatar, setChooseAvatar] = useState(false);
  const [userParsed, setUserParsed] = useState(null);
  const user = useSelector((state) => state.userSlice.value);
  const dispatch = useDispatch();

  const socket = useSocket();

  // Lấy dữ liệu người dùng từ AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const userData = await AsyncStorage.getItem("userCurrent");

        if (userData) {
          const parsedUserData = JSON.parse(userData);
          // console.log("Parsed user data:", parsedUserData);
          // Dispatch action to set user data in Redux store
          setUserParsed(parsedUserData);
        } else {
          console.log("No user data found in AsyncStorage.");
        }
      } catch (error) {
        console.error("Error fetching user data from AsyncStorage:", error);
      }
    })();
  }, []);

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
      // console.log(file);
      // Gửi ảnh lên server
      const formData = new FormData();
      formData.append("image", file);
      try {
        const response = await axios.post(
          `${BASE_URL}/storage-service/api/image/post-image`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        if (response.data.status === "OK") {
          const uploadedAvatarUrl = response.data.imageUrl;
          // console.log("userID", userParsed.userID);
          // console.log("userParsed", userParsed?.accessToken);
          // console.log("chatID", item.chatID); // bạn cần truyền đúng group hiện tại
          // console.log("phoneSender", userParsed.phone);
          // console.log("Avatar URL:", uploadedAvatarUrl);
          socket.emit("update avatar group", {
            userID: userParsed.userID,
            token: userParsed?.accessToken,
            chatID: item.chatID,
            avatar: uploadedAvatarUrl,
            phoneSender: userParsed.phone,
          });
          setChooseAvatar(response.data.imageUrl);
          //console.log("Image uploaded successfully:", response.data);
          // await getListChatUser(user.phone, dispatch);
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
            headers: {
              "Content-Type": "multipart/form-data",
            },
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
          await getListChatUser(user.phone, dispatch);
        }
      } catch (err) {
        console.log("update background");
      }
    }
  };

  // useEffect(() => {
  //   console.log("Avatar item nhận được:", item?.avatar);
  //   console.log("Avatar chọn mới:", chooseAvatar);
  // }, [chooseAvatar]);

  return (
    <View style={styles.container}>
      {/* Header cố định */}
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Tùy chọn</Text>
      </View>

      {/* Nội dung cuộn */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Phần tên nhóm và avatar */}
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
          <TouchableOpacity>
            <Text style={styles.groupName}>Đặt tên nhóm ✎</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Các nút chức năng hàng đầu */}
        <View style={styles.iconRow}>
          <TouchableOpacity style={styles.icon}>
            <Text>🔍 Tìm tin nhắn</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.icon}>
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

        {/* Các mục menu phần 1 */}
        <View style={styles.menu}>
          {/* <MenuItem title="Thêm mô tả nhóm" /> */}
          {/* <MenuItem title="Ảnh, file, link" /> */}
          {/* <MenuItem title="Lịch nhóm" /> */}
          {/* <MenuItem title="Tin nhắn đã ghim" /> */}
          {/* <MenuItem title="Bình chọn" /> */}
          {/* <MenuItem title="Cài đặt nhóm" /> */}
          <MenuItem
            title="Xem thành viên (4)"
            onPress={() =>
              navigation.navigate("ListMember", {
                item,
              })
            }
          />
          <MenuItem title="Phê duyệt thành viên mới" />
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Các mục menu phần 2 (ảnh mới gửi) */}
        <View style={styles.menu}>
          {/* <MenuSwitch title="Ghim trò chuyện" /> */}
          {/* <MenuItem title="Thẻ phân loại\nChưa gắn thẻ" /> */}
          {/* <MenuSwitch title="Ẩn trò chuyện" /> */}
          {/* <MenuItem title="Cài đặt cá nhân" /> */}
          {/* <MenuItem title="Tin nhắn tự xoá\nKhông tự xoá" /> */}
          {/* <MenuItem title="Báo xấu" /> */}
          <MenuItem title="Chuyển quyền trưởng nhóm" />
          {/* <MenuItem title="Dung lượng trò chuyện" /> */}
          {/* <MenuItem title="Xoá lịch sử trò chuyện" /> */}
          <MenuItem title="Rời nhóm" color="red" />
          <MenuItem title="Giải tán nhóm" color="red" />
        </View>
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
});
