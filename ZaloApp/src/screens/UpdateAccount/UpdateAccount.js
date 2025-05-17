import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Image,
  Button,
  Modal,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import passwordValidator from "password-validator";
import axiosConfig, { getInfoUser } from "../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { ChooseDayOfBirth } from "../../components";
import Checkbox from "expo-checkbox";
import { deEncodeUser } from "../../utilities/jwt/jwt";
import axios from "axios";
import { useDispatch } from "react-redux";
import { getUser } from "../../redux/slice/UserReducer";
import { useSocket } from "../../context/SocketProvider";
import { BASE_URL } from "../../utilities/axios";

const UpdateAccount = ({ navigation, route }) => {
  const socket = useSocket();
  const [showPassWord, setShowPassWord] = useState({
    newPassword: false,
    newPasswordAgain: false,
  });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");

  const inputPasswordRef = useRef();
  const inputPasswordAgainRef = useRef();

  const [urlImage, setUrlImage] = useState("");
  const [dayOfBirth, setDayOfBirth] = useState("");
  const [openModalDayOfBirth, setOpenModalDayOfBirth] = useState(false);
  const [gender, setGender] = useState({
    male: false,
    female: false,
  });
  const [loading, setLoading] = useState(false);
  const [statusTransferPage, setStatusTransferPage] = useState(false);

  const dispatch = useDispatch();

  const handleActionButtonContinue = async () => {
    if (urlImage == "") {
      Alert.alert("Thông báo", "Vui lòng chọn ảnh đại diện!");
      return;
    } else if (username == "") {
      Alert.alert("Thống báo", "Vui lòng nhập tên tài khoản!");
      return;
    } else if (dayOfBirth == "") {
      Alert.alert("Thông báo", "Vui lòng nhập ngày sinh");
      return;
    } else if (gender.male == false && gender.female == false) {
      Alert.alert("Thông báo", "Vui lòng chọn giới tính");
      return;
    } else if (password == "") {
      Alert.alert("Thống báo", "Vui lòng nhập mật khẩu!");
      return;
    } else if (password != passwordAgain) {
      Alert.alert(
        "Thống báo",
        "Mật khẩu và xác nhận mật khẩu không khớp. Vui lòng kiểm tra lại!"
      );
      inputPasswordAgainRef.current.focus();
      return;
    } else {
      // tạo account
      const formData = new FormData();
      formData.append("image", urlImage);
      formData.append("phone", route?.params?.phone);
      formData.append("confirmPassword", passwordAgain);
      formData.append("password", password);
      formData.append("userName", username);
      formData.append(
        "dob",
        new Date(dayOfBirth.split("-").reverse().join("-")).toISOString()
      );
      formData.append(
        "gender",
        gender.male == true ? gender.male : false // nam : 1 - nữ 0
      );
      try {
        setLoading(true);
        const account = await axios.post(
          `${BASE_URL}/user-service/api/account/sign-up`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        if (account.data.status === "OK") {
          const user = deEncodeUser(account.data.accessToken);
          // dang ky lai socket de load room chat
          socket.emit("register", user.payload.userID);
          Alert.alert("Thông báo", "Tạo tài khoản thành công");

          // lưu dữ liệu vào redux và AsyncStorage
          await getInfoUser(
            user.payload.userID,
            dispatch,
            getUser,
            user.payload.phone
          );
          await AsyncStorage.setItem(
            "userCurrent",
            JSON.stringify({
              userID: user.payload.userID,
              phone: user.payload.phone,
              accessToken: account.data.accessToken,
              refreshToken: account.data.refreshToken,
            })
          );
          setStatusTransferPage(true);
        } else {
          Alert.alert(
            "Thông báo",
            `Tạo tài khoản không thành công.\n${account.data.message}`
          );
        }
      } catch (err) {
        setLoading(false);
        if (err.response) {
          const { message, status } = err.response.data;
          Alert.alert(
            "Thông báo",
            `Tạo tài khoản không thành công vì: ${status}: ${message} `
          );
          return;
        }
      } finally {
        setLoading(false);
      }
    }
  };

  // check năm nhuận
  const checkYear = (year) => {
    if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0) return true;
    return false;
  };

  useEffect(() => {
    if (statusTransferPage) navigation.navigate("Tab");
    return () => {
      setLoading(false); // reset modal/loading khi rời trang
    };
  }, [statusTransferPage]);

  const handleVerifyPassword = (password) => {
    const schemaPassword = new passwordValidator()
      .is()
      .min(8, "Mật khẩu phải tối thiểu 8 kí tự")
      .is()
      .max(32, "Mật khẩu tối đa thiểu 32 kí tự")
      .has()
      .lowercase(1, "Mật khẩu phải chứa kí tự viết thường")
      .has()
      .uppercase(1, "Mật khẩu phải chứa kí tự viết hoa")
      .has()
      .digits(1, "Mật khẩu phải chứa kí tự số")
      .has()
      .symbols(1, "Mật khẩu phải chứa kí tự đặc biệt")
      .has()
      .not()
      .spaces(1, "Mật khẩu không được chứa khoảng trắng")
      .is()
      .not()
      .oneOf(["Passw0rd", "Password123", "12345678"], "Mật khẩu quá yếu");

    const resultValidate = schemaPassword.validate(password);
    if (!resultValidate) {
      const validate = schemaPassword.validate(password, { details: true });
      Alert.alert("Thông báo", validate[0].message);
      // focus again input password
      inputPasswordRef.current.focus();
      return;
    }
  };

  // handle choose avatar
  const handleChooseAvatar = async () => {
    const image = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: true,
    });

    if (!image.canceled) {
      const file = {
        uri: image.assets[0].uri,
        name: image.assets[0].fileName || "photo.jpg",
        type: image.assets[0].mimeType || "image/jpeg",
      };
      // console.log(file);
      setUrlImage(file);
    }
  };
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView style={styles.container}>
        {Platform.OS === "ios" ? (
          <View style={{ width: "100%", height: 40 }} />
        ) : (
          <></>
        )}
        <Pressable style={styles.header} onPress={() => navigation.goBack("")}>
          <FontAwesome6Icon name="arrow-left" size={20} />
        </Pressable>
        <View style={styles.containerImage}>
          <Image
            source={{
              uri:
                urlImage === ""
                  ? "https://cdn-icons-png.flaticon.com/512/6596/6596121.png"
                  : `${urlImage.uri}`,
            }}
            style={{ width: 140, height: 140, borderRadius: 75 }}
          />
          <View style={{ width: "100%", alignItems: "center" }}>
            <TouchableOpacity
              style={{
                width: 120,
                height: 40,
                borderRadius: 10,
                backgroundColor: "#1169fe",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 12,
              }}
              onPress={handleChooseAvatar}
            >
              <Text
                style={{ fontSize: 16, fontWeight: "bold", color: "white" }}
              >
                Chọn avatar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.content}>
          <View style={styles.contentItem}>
            <Text style={styles.textOfContentItem}>Nhập tên người dùng</Text>
            <TextInput
              style={[
                styles.inputInContent,
                {
                  width: "100%",
                  borderColor: "rgba(0, 0, 0, 0.5)",
                  borderWidth: 1,
                  borderRadius: 8,
                },
              ]}
              numberOfLines={1}
              value={username}
              onChangeText={(text) => setUsername(text)}
            />
          </View>

          <View
            style={{
              flexDirection: "row",
              width: "100%",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={[styles.contentItem, { width: "50%" }]}>
              <Text style={styles.textOfContentItem}>Nhập ngày sinh</Text>
              <View style={styles.groupInput}>
                <TextInput
                  style={styles.inputInContent}
                  numberOfLines={1}
                  value={dayOfBirth}
                />
                <Pressable
                  style={{
                    width: "15%",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "row",
                  }}
                  onPress={() => setOpenModalDayOfBirth(true)}
                >
                  <FontAwesome6Icon name="calendar" size={20} />
                </Pressable>
              </View>
            </View>
            <View style={[styles.contentItem, { width: "45%" }]}>
              <Text style={styles.textOfContentItem}>Giới tính</Text>
              <View
                style={[
                  styles.groupInput,
                  { height: 45, paddingHorizontal: 15 },
                ]}
              >
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <Checkbox
                    value={gender.male}
                    onValueChange={() =>
                      setGender((prev) => ({ male: true, female: false }))
                    }
                    style={{ borderRadius: 20 }}
                  />
                  <Text style={{ fontSize: 15 }}>Nam</Text>
                </View>
                <View style={{ flexDirection: "row", gap: 10 }}>
                  <Checkbox
                    value={gender.female}
                    onValueChange={() =>
                      setGender((prev) => ({
                        male: false,
                        female: true,
                      }))
                    }
                    style={{ borderRadius: 20 }}
                  />
                  <Text style={{ fontSize: 15 }}>Nữ</Text>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.contentItem}>
            <Text style={styles.textOfContentItem}>Nhập mật khẩu</Text>
            <View style={styles.groupInput}>
              <TextInput
                ref={inputPasswordRef}
                style={styles.inputInContent}
                numberOfLines={1}
                secureTextEntry={!showPassWord.newPassword}
                value={password}
                onChangeText={(text) => setPassword(text)}
                onBlur={() => {
                  handleVerifyPassword(password);
                }}
              />
              <Pressable
                style={{
                  width: "15%",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                }}
                onPress={() =>
                  setShowPassWord((prev) => ({
                    ...prev,
                    newPassword: !prev.newPassword,
                  }))
                }
              >
                {showPassWord.newPassword && (
                  <FontAwesome6Icon
                    name="eye"
                    size={20}
                    style={{ textAlign: "center" }}
                  />
                )}
                {!showPassWord.newPassword && (
                  <FontAwesome6Icon
                    name="eye-slash"
                    size={20}
                    style={{ textAlign: "center" }}
                  />
                )}
              </Pressable>
            </View>
          </View>
          <View style={styles.contentItem}>
            <Text style={styles.textOfContentItem}>Xác nhận mật khẩu</Text>
            <View style={styles.groupInput}>
              <TextInput
                ref={inputPasswordAgainRef}
                style={styles.inputInContent}
                numberOfLines={1}
                secureTextEntry={!showPassWord.newPasswordAgain}
                value={passwordAgain}
                onChangeText={(text) => setPasswordAgain(text)}
                onBlur={() => {
                  handleVerifyPassword(passwordAgain);
                }}
              />
              <Pressable
                style={{
                  width: "15%",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                }}
                onPress={() =>
                  setShowPassWord((prev) => ({
                    ...prev,
                    newPasswordAgain: !prev.newPasswordAgain,
                  }))
                }
              >
                {showPassWord.newPasswordAgain && (
                  <FontAwesome6Icon
                    name="eye"
                    size={20}
                    style={{ textAlign: "center" }}
                  />
                )}
                {!showPassWord.newPasswordAgain && (
                  <FontAwesome6Icon
                    name="eye-slash"
                    size={20}
                    style={{ textAlign: "center" }}
                  />
                )}
              </Pressable>
            </View>
          </View>
        </View>
        <View style={{ width: "100%", alignItems: "center" }}>
          <TouchableOpacity
            style={[
              styles.buttonAction,
              {
                backgroundColor: "#1068fe",
              },
            ]}
            onPress={() => handleActionButtonContinue()}
          >
            <Text
              style={[
                styles.textInputButton,
                {
                  color: "white",
                },
              ]}
            >
              Tiếp tục
            </Text>
          </TouchableOpacity>
        </View>
        <Modal transparent={true} visible={openModalDayOfBirth}>
          <View
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              left: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: "90%",
                top: "35%",
                backgroundColor: "white",
                flexDirection: "row",
                height: 200,
                borderRadius: 10,
              }}
            >
              <ChooseDayOfBirth
                width={"100%"}
                handleAcceptDayOfBirth={(day, month, year) => {
                  const currentYear = new Date();
                  if (
                    year >= currentYear.getFullYear() ||
                    currentYear.getFullYear() - Number.parseInt(year) < 18
                  ) {
                    Alert.alert(
                      "Thông báo",
                      "Năm sinh phải nhỏ hơn năm hiện tại và tối thiểu đủ 18 tuổi!"
                    );
                    return;
                  } else if (Number.parseInt(month) == 2) {
                    if (checkYear(Number.parseInt(year))) {
                      if (Number.parseInt(day) >= 30) {
                        Alert.alert(
                          "Thông báo",
                          "Năm nhuận tháng 2 chỉ có 29 ngày"
                        );
                        return;
                      } else {
                        const dayFormat = day < 10 ? `0${day}` : day;
                        const monthFormat = month < 10 ? `0${month}` : month;
                        setDayOfBirth(
                          dayFormat + "-" + monthFormat + "-" + year
                        );
                        setOpenModalDayOfBirth(false);
                      }
                    } else {
                      if (Number.parseInt(day) >= 29) {
                        Alert.alert(
                          "Thông báo",
                          "Năm không nhuận tháng 2 chỉ có 28 ngày"
                        );
                        return;
                      } else {
                        const dayFormat = day < 10 ? `0${day}` : day;
                        const monthFormat = month < 10 ? `0${month}` : month;
                        setDayOfBirth(
                          dayFormat + "-" + monthFormat + "-" + year
                        );
                        setOpenModalDayOfBirth(false);
                      }
                    }
                  } else {
                    const dayFormat = day < 10 ? `0${day}` : day;
                    const monthFormat = month < 10 ? `0${month}` : month;
                    setDayOfBirth(dayFormat + "-" + monthFormat + "-" + year);
                    setOpenModalDayOfBirth(false);
                  }
                }}
              />
            </View>
          </View>
        </Modal>

        {loading && (
          <Modal transparent={true} visible={loading} animationType="fade">
            <View
              style={{
                width: "100%",
                position: "absolute",
                top: 0,
                right: 0,
                left: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.4)",
              }}
            >
              <View
                style={{
                  width: "80%",
                  height: 150,
                  alignSelf: "center",
                  top: "35%",
                  backgroundColor: "white",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 20,
                }}
              >
                {loading ? (
                  <View>
                    <Text
                      style={{
                        fontSize: 25,
                        fontWeight: "500",
                        marginBottom: 12,
                      }}
                    >
                      Đang tạo tài khoản...
                    </Text>
                    <ActivityIndicator size={30} />
                  </View>
                ) : (
                  <></>
                )}
              </View>
            </View>
          </Modal>
        )}
        <StatusBar style="auto" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 15,
    width: "100%",
  },
  header: {
    width: "100%",
    height: 70,
    backgroundColor: "white",
    paddingTop: 15,
  },
  content: {
    flexDirection: "column",
    width: "100%",
  },
  contentItem: {
    width: "100%",
    marginBottom: 10,
  },
  textOfContentItem: {
    fontSize: 16,
    fontWeight: 600,
    width: "100%",
    marginBottom: 8,
  },
  inputInContent: {
    width: "85%",
    height: 45,
    fontSize: 16,
    paddingLeft: 10,
  },
  groupInput: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    borderColor: "rgba(0, 0, 0, 0.5)",
    borderWidth: 1,
    borderRadius: 8,
  },
  buttonAction: {
    height: 50,
    borderRadius: 50,
    borderColor: "transparent",
    borderWidth: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  textInputButton: {
    fontSize: 18,
    textAlign: "center",
  },
  containerImage: {
    width: "100%",
    height: 220,
    alignItems: "center",
  },
});

export default UpdateAccount;
