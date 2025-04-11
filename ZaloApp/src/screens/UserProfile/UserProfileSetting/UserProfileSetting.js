import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Switch,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";
const { useSelector } = require("react-redux");
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import * as ImagePicker from "expo-image-picker";
import axiosConfig from "../../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { getUser, updateUser } from "../../../redux/slice/UserReducer";

const UserSettingsScreen = ({ navigation, route }) => {
  const user = useSelector((state) => state.userSlice.value);
  const dispatch = useDispatch();

  // Choose Background
  const [isBackgroundVisible, setIsBackgroundVisible] = useState(false);
  const [backgroundProfile, setBackgroundProfile] = useState(null);
  const [accessToken, setAccessToken] = useState("");
  useEffect(() => {
    const getAccessToken = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("userCurrent");
        if (jsonValue != null) {
          const userData = JSON.parse(jsonValue);
          setAccessToken(userData.accessToken);
          console.log("Access Token:", userData.accessToken);
        }
      } catch (e) {
        console.error("Error reading access token from AsyncStorage", e);
      }
    };

    getAccessToken();
  }, []);

  const handleChoosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setBackgroundProfile(uri);
      handleUpdate(uri);
    }
  };

  const handleUpdate = async (uri) => {
    try {
      const formData = new FormData();
      formData.append("background", {
        uri: uri,
        type: "image/jpeg",
        name: "avatar.jpg",
      });

      const updateProfileData = await axiosConfig(accessToken).post(
        "/user-service/api/user/update/" + user.userID,
        formData
      );
      if (updateProfileData.data.status === "OK") {
        dispatch(
          updateUser({ ...updateProfileData.data.userNew, phone: user.phone })
        );
        console.log("Cập nhật thành công:", updateProfileData.data.message);
        console.log(updateProfileData.data);
        Alert.alert(
          "Cập nhật thành công",
          "Ảnh bìa đã được cập nhật thành công.",
          [{ text: "OK" }],
          { cancelable: false }
        );
        setIsBackgroundVisible(false);
        navigation.navigate("UserProfile");
      } else {
        console.log("Cập nhật thất bại:", updateProfileData.data.message);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      console.log(error.response.data);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.userHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="left"
            size={18}
            color="#fff"
            style={{ marginTop: 25 }}
          />
        </TouchableOpacity>
        <Text style={styles.header}>{user.name}</Text>
      </View>

      <View style={styles.optionContainer}>
        {/* 1 */}
        <View>
          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Thông tin</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Đổi ảnh đại diện</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity
              style={styles.option}
              onPress={() => setIsBackgroundVisible(true)}
            >
              <Text style={styles.optionText}>Đổi ảnh bìa</Text>
            </TouchableOpacity>
            <Modal
              visible={isBackgroundVisible}
              animationType="slide"
              transparent={true}
              onRequestClose={() => setIsBackgroundVisible(false)}
            >
              <Pressable
                style={styles.modalContainer}
                onPress={() => setIsBackgroundVisible(false)}
              >
                <View style={styles.modalContent}>
                  <View style={styles.dragIndicator} />
                  <TouchableOpacity style={styles.item}>
                    <Ionicons name="brush-outline" size={24} color="#ff4081" />
                    <Text style={styles.text}>Chọn từ Kho ảnh zStyle</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.item}>
                    <Ionicons name="camera-outline" size={24} color="#333" />
                    <Text style={styles.text}>Chụp ảnh mới</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.item}
                    onPress={handleChoosePhoto}
                  >
                    <MaterialIcons
                      name="photo-library"
                      size={24}
                      color="#333"
                    />
                    <Text style={styles.text}>Chọn ảnh trên máy</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Modal>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>
                Cập nhật giới thiệu bản thân
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Ví của tôi</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2 */}
        <View>
          <View style={styles.optionItem}>
            <Text style={styles.sectionHeader}>Cài đặt</Text>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Mã QR của tôi</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Quyền riêng tư</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Quản lý tài khoản</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.optionItem}>
            <TouchableOpacity style={styles.option}>
              <Text style={styles.optionText}>Cài đặt chung</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E0E0E0",
  },

  userHeader: {
    width: "100%",
    height: 90,
    backgroundColor: "#008efc",
    flexDirection: "row",
    alignItems: "flex-end",
    paddingLeft: 16,
    gap: 16,
    paddingBottom: 15,
  },
  header: {
    fontSize: 17,
    fontWeight: "500",
    color: "#fff",
    marginTop: 29,
  },
  sectionHeader: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: 15,
    color: "#007AFF",
    fontWeight: "500",
  },
  optionContainer: {
    gap: 8,
  },
  optionItem: {
    paddingLeft: 16,
    backgroundColor: "#fff",
    paddingTop: 10,
  },
  option: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E0E0E0",
  },
  optionText: {
    fontSize: 15,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  deleteButton: {
    paddingVertical: 10,
  },
  deleteText: {
    fontSize: 16,
    color: "#FF3B30",
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    paddingHorizontal: 20,
    gap: 15,
    paddingTop: 10,
    paddingBottom: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    height: 250,
  },
  dragIndicator: {
    width: 50,
    height: 5,
    borderRadius: 10,
    backgroundColor: "#E0E0E0",
    alignSelf: "center",
    marginBottom: 10,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E0E0E0",
  },
  text: {
    marginLeft: 12,
    fontSize: 16,
    color: "#000",
  },
});

export default UserSettingsScreen;
