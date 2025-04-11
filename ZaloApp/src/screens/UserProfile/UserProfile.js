import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  FlatList,
  Modal,
  Dimensions,
  Pressable,
  Alert,
} from "react-native";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { GlobalHeader, StatusBarIOS } from "../../components";
import AntDesign from "react-native-vector-icons/AntDesign";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
const { height } = Dimensions.get("window");
import { RadioButton } from "react-native-paper";
import CustomDatePicker from "../../components/UserProfileTool/CustomDatePicker";
const { useSelector } = require("react-redux");
import axiosConfig from "../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch } from "react-redux";
import { getUser, updateUser } from "../../redux/slice/UserReducer";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import  Feather  from "react-native-vector-icons/Feather";

const UserProfile = ({ navigation, route }) => {
  const user = useSelector((state) => state.userSlice.value);
  const dispatch = useDispatch();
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

  const dataTool = [
    {
      id: 1,
      name: "Cài zStyle",
      iconName: "user-pen",
      color: "#2c80fd",
    },
    {
      id: 2,
      name: "Ảnh của tôi",
      iconName: "image",
      color: "#0069f6",
    },
    {
      id: 3,
      name: "Kho khoảnh khắc",
      iconName: "box-archive",
      color: "#11aee3",
    },
    {
      id: 4,
      name: "Kỉ niệm năm xưa",
      iconName: "clock-rotate-left",
      color: "#df6319",
    },
    {
      id: 5,
      name: "Video của tôi",
      iconName: "video",
      color: "#38b665",
    },
  ];

  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState("custom");
  const options = [
    { label: "Toàn bộ nhật ký", value: "all" },
    { label: "Trong 7 ngày gần nhất", value: "7days" },
    { label: "Trong 1 tháng gần nhất", value: "1month" },
    { label: "Trong 6 tháng gần nhất", value: "6months" },
    { label: "Tùy chỉnh", value: "custom" },
  ];

  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dateRange, setDateRange] = useState("Từ 11/12/2024 đến hôm nay");

  const handleDateChange = (day, month, year) => {
    const newDate = new Date(year, month - 1, day);
    setSelectedDate(newDate);
    const formattedDate = `${newDate.getDate().toString().padStart(2, "0")}/${(
      newDate.getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}/${newDate.getFullYear()}`;
    setDateRange(`Từ ${formattedDate} đến hôm nay`);
  };

  const formatDate = (date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const formattedDate = formatDate(selectedDate);

  const ListItem = ({ item }) => (
    <TouchableOpacity style={style.listItem}>
      <FontAwesome6 name={item.iconName} color={item.color} size={17} />
      <Text style={style.listLabel}>{item.name}</Text>
    </TouchableOpacity>
  );

  // View background
  const [viewBackgroundVisible, setViewBackgroundVisible] = useState(false);

  // Download image
  const handleDownloadImage = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('Cần quyền truy cập thư viện ảnh để tải ảnh.');
        return;
      }
  
      const fileUri = FileSystem.documentDirectory + 'downloaded.jpg';
      const downloadResumable = FileSystem.createDownloadResumable(
        user.background,
        fileUri
      );
  
      const { uri } = await downloadResumable.downloadAsync();
      await MediaLibrary.createAssetAsync(uri);
      alert('Đã lưu ảnh vào thư viện!');
    } catch (error) {
      console.log('Lỗi khi tải ảnh:', error);
      alert('Tải ảnh thất bại.');
    }
  };


  // Take a photo and upload it 
  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      alert("Ứng dụng cần quyền truy cập Camera để chụp ảnh.");
      return;
    }
  
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.3,
    });
  
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setBackgroundProfile(uri);
      handleUpdate(uri);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={style.container}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
    >
      <View style={style.imageBGHeader}>
        <TouchableOpacity
          style={{ width: "100%", height: "100%" }}
          onPress={() => setIsBackgroundVisible(true)}
        >
          <Image
            source={
              user.background
                ? { uri: user.background }
                : {
                    uri: "https://th.bing.com/th/id/OIP.Cdm86CJYnCUROjPy9iXs1AHaE8?rs=1&pid=ImgDetMain",
                  }
            }
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          ></Image>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0, 0, 0, 0.18)",
            }}
          />
          <Modal
            visible={isBackgroundVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setIsBackgroundVisible(false)}
          >
            <Pressable
              style={style.modalBackgroundContainer}
              onPress={() => setIsBackgroundVisible(false)}
            >
              <View style={style.modalBackgroundContent}>
                <View style={style.dragIndicator} />
                <TouchableOpacity style={style.item}>
                  <Ionicons name="brush-outline" size={24} color="#ff4081" />
                  <Text style={style.text}>Chọn từ Kho ảnh zStyle</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={style.item}
                  onPress={() => setViewBackgroundVisible(true)}
                >
                  <AntDesign name="picture" size={24} color="#333" />
                  <Text style={style.text}>Xem ảnh bìa</Text>
                  <Modal
                    visible={viewBackgroundVisible}
                    animationType="fade"
                    transparent={false}
                    onRequestClose={() => setViewBackgroundVisible(false)}
                  >
                    <View style={{ flex: 1, backgroundColor: "#000" }}>
                      {/* Header */}
                      <View
                        style={{
                          paddingTop: 50,
                          paddingHorizontal: 20,
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        {/* Nút Đóng */}
                        <TouchableOpacity
                          onPress={() => setViewBackgroundVisible(false)}
                        >
                          <Text style={{ color: "white", fontSize: 16 }}>
                            Đóng
                          </Text>
                        </TouchableOpacity>

                        {/* Nút Tải xuống */}
                        <TouchableOpacity onPress={handleDownloadImage}>
                          <Feather name="download" size={24} color="white" />
                        </TouchableOpacity>
                      </View>

                      {/* Ảnh */}
                      <View
                        style={{
                          flex: 1,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        {user.background ? (
                          <Image
                            source={{ uri: user.background }}
                            style={{
                              width: "100%",
                              height: "100%",
                              resizeMode: "contain",
                            }}
                          />
                        ) : (
                          <Text style={{ color: "white" }}>Không có ảnh</Text>
                        )}
                      </View>
                    </View>
                  </Modal>
                </TouchableOpacity>

                <TouchableOpacity style={style.item}
                onPress={handleTakePhoto}
                >
                  <Ionicons name="camera-outline" size={24} color="#333" />
                  <Text style={style.text}>Chụp ảnh mới</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={style.item}
                  onPress={handleChoosePhoto}
                >
                  <MaterialIcons name="photo-library" size={24} color="#333" />
                  <Text style={style.text}>Chọn ảnh trên máy</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Modal>
        </TouchableOpacity>
        <View style={style.optionHeader}>
          <View style={style.optionFluid}>
            <View style={style.optionLeftItem}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <MaterialCommunityIcons
                  name="chevron-left"
                  size={28}
                  color="#f7f7f7"
                  style={{ elevation: 2 }}
                />
              </TouchableOpacity>
            </View>

            <View style={style.optionRightItem}>
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <MaterialCommunityIcons
                  name="archive-eye-outline"
                  size={26}
                  color="#f7f7f7"
                  style={{ elevation: 2 }}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate("UserProfileSetting")}
              >
                <MaterialCommunityIcons
                  name="dots-horizontal"
                  size={28}
                  color="#f7f7f7"
                  style={{ elevation: 2 }}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      <View style={style.avatarContainer}>
        <TouchableOpacity style={style.avatarItem}>
          <Image
            source={
              user.avatar
                ? { uri: user.avatar }
                : require("../../../assets/img/Profile/Default profile.jpg")
            }
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 75,
              objectFit: "cover",
            }}
          ></Image>
        </TouchableOpacity>
      </View>

      <View style={style.usernameContainer}>
        <Text style={{ fontSize: 18, fontWeight: "500" }}>{user.name}</Text>
        <TouchableOpacity
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            width: 180,
            height: 25,
          }}
        >
          <MaterialCommunityIcons name="pencil" size={12} color="#046ef8" />
          <Text style={{ fontSize: 12, color: "#046ef8" }}>
            {" "}
            Cập nhật giới thiệu bản thân
          </Text>
        </TouchableOpacity>
      </View>

      <View style={style.toolContainer}>
        <FlatList
          data={dataTool}
          horizontal
          scrollEnabled
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ListItem item={item} />}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={style.flatListContainer}
        />
      </View>

      <View style={style.diaryEntryContainer}>
        <View style={style.imageContainer}>
          <Image
            source={
              user.avatar
                ? { uri: user.avatar }
                : require("../../../assets/img/Profile/Default profile.jpg")
            }
            style={style.image}
          />
        </View>
        <Text style={style.title}>Hôm nay {user.name} có gì vui?</Text>
        <Text style={style.description}>
          Đây là Nhật ký của bạn - Hãy làm đầy nhật ký với những dấu ấn cuộc đời
          và kỷ niệm đáng nhớ nhé!
        </Text>
        <TouchableOpacity style={style.button}>
          <Text style={style.buttonText}>Đăng lên Nhật ký</Text>
        </TouchableOpacity>
      </View>
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={style.modalContainer}>
          <View style={style.modalContent}>
            <View style={style.header}>
              <Text style={style.modalTitle}>Cho phép bạn bè xem nhật ký</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={style.closeButton}
              >
                <AntDesign name="close" style={style.closeButtonText} />
              </TouchableOpacity>
            </View>
            {!isDatePickerVisible ? (
              <>
                {options.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={style.option}
                    onPress={() => setSelectedOption(option.value)}
                  >
                    <RadioButton
                      value={option.value}
                      status={
                        selectedOption === option.value
                          ? "checked"
                          : "unchecked"
                      }
                    />
                    <Text style={style.optionText}>{option.label}</Text>
                  </TouchableOpacity>
                ))}

                {selectedOption === "custom" && (
                  <>
                    <Text
                      style={style.dateRange}
                      onPress={() => setDatePickerVisible(true)}
                    >
                      {dateRange}
                    </Text>
                  </>
                )}

                <TouchableOpacity
                  style={style.saveButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={style.saveButtonText}>LƯU</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={style.dateNotice}>
                  Bạn bè sẽ không thấy các bài đăng trước{" "}
                  <Text style={{ fontWeight: "bold" }}>
                    {formatDate(selectedDate)}
                  </Text>
                </Text>
                <View style={style.customPickerContainer}>
                  <CustomDatePicker
                    onDateChange={handleDateChange}
                    initialDate={selectedDate}
                  />
                </View>
                <TouchableOpacity
                  style={style.saveButton}
                  onPress={() => {
                    const formattedDate = `${selectedDate
                      .getDate()
                      .toString()
                      .padStart(2, "0")}/${(selectedDate.getMonth() + 1)
                      .toString()
                      .padStart(2, "0")}/${selectedDate.getFullYear()}`;
                    setDateRange(`Từ ${formattedDate} đến hôm nay`);
                    setDatePickerVisible(false);
                  }}
                >
                  <Text style={style.saveButtonText}>XONG</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default UserProfile;

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },
  imageBGHeader: {
    width: "100%",
    height: Platform.OS === "ios" ? 245 : 200,
    justifyContent: "center",
    alignItems: "center",
    objectFit: "cover",
    position: "relative",
    zIndex: 1,
  },
  optionHeader: {
    position: "absolute",
    width: "100%",
    height: Platform.OS === "ios" ? 55 : 55,
    zIndex: 0,
    paddingVertical: Platform.OS === "ios" ? 50 : 15,
    top: 0,
  },
  optionFluid: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    height: 50,
  },
  optionLeftItem: {
    width: "50%",
    height: "100%",
    flexDirection: "row",
    paddingHorizontal: 10,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  optionRightItem: {
    width: "50%",
    height: "100%",
    flexDirection: "row",
    paddingHorizontal: 10,
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 20,
  },
  avatarContainer: {
    width: "100%",
    height: Platform.OS === "ios" ? 40 : 35,
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
    zIndex: 1,
    paddingVertical: 2,
  },
  avatarItem: {
    width: Platform.OS === "ios" ? 130 : 120,
    height: Platform.OS === "ios" ? 130 : 120,
    borderRadius: 75,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    padding: 4,
  },
  usernameContainer: {
    width: "100%",
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
    gap: 5,
  },
  toolContainer: {
    width: "100%",
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#f7f7f7",
  },
  flatListContainer: {
    paddingBottom: 16,
    paddingHorizontal: 10,
    gap: 5,
  },
  listItem: {
    alignItems: "center",
    justifyContent: "center",
    padding: 13,
    borderRadius: 10,
    backgroundColor: "white",
    marginHorizontal: 4,
    flexDirection: "row",
    gap: 7,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  icon: {
    width: 35,
    height: 35,
    marginBottom: 4,
  },
  listLabel: {
    fontSize: 13,
    color: "black",
  },
  diaryEntryContainer: {
    padding: 16,
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    shadowColor: "#000",
    flex: 1,
  },
  imageContainer: {
    marginBottom: 16,
  },
  image: {
    width: 90,
    height: 90,
    resizeMode: "cover",
    borderRadius: 40,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: "#666666",
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  button: {
    backgroundColor: "#1877F2",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 30,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    height: height / 1.9,
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e0e0e0",
    width: "100%",
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "gray",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  optionText: {
    fontSize: 16,
    marginLeft: 10,
  },
  dateRange: {
    fontSize: 14,
    color: "gray",
    marginTop: -10,
    marginLeft: 35,
  },
  saveButton: {
    marginTop: 20,
    backgroundColor: "#d3d3d3",
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  dateNotice: {
    fontSize: 16,
  },
  customPickerContainer: {
    height: height / 3.5,
    backgroundColor: "white",
    borderRadius: 12,
    overflow: "hidden",
  },
  modalBackgroundContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalBackgroundContent: {
    backgroundColor: "white",
    paddingHorizontal: 20,
    gap: 15,
    paddingTop: 10,
    paddingBottom: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    height: 300,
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
