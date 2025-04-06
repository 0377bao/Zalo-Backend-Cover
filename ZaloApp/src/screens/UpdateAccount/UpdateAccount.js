import React, { useRef, useState } from "react";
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
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import passwordValidator from "password-validator";
import axiosConfig from "../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { CalendarCustom } from "../../components";
import Checkbox from "expo-checkbox";

const UpdateAccount = ({ navigation, route }) => {
  const [showPassWord, setShowPassWord] = useState({
    newPassword: false,
    newPasswordAgain: false,
  });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");

  const inputPasswordRef = useRef();

  const [urlImage, setUrlImage] = useState("");
  const [dayOfBirth, setDayOfBirth] = useState("");
  const [openModalDayOfBirth, setOpenModalDayOfBirth] = useState(false);

  const handleActionButtonContinue = async () => {
    if (username == "") {
      Alert.alert("Thống báo", "Vui lòng nhập tên tài khoản!");

      return;
    } else if (password == "") {
      Alert.alert("Thống báo", "Vui lòng nhập mật khẩu!");
      return;
    } else if (password != passwordAgain) {
      Alert.alert(
        "Thống báo",
        "Mật khẩu và xác nhận mật khẩu không khớp. Vui long kiểm tra lại!"
      );
      return;
    } else {
      // tạo account
      try {
        const account = await axiosConfig().post(
          "/user-service/api/account/sign-up",
          {
            phone: route.params?.phone,
            password: password,
            confirmPassword: passwordAgain,
            userName: username,
          }
        );
        if (account.data) {
          AsyncStorage.setItem("userCurrent", JSON.stringify(account.data));
          Alert.alert("Thông báo", "Tạo tài khoản thành công");
          navigation.navigate("Tab");
        }
      } catch (err) {
        if (err.response) {
          const { message, status } = err.response;
          Alert.alert(
            "Thông báo",
            `Tạo tài khoản không thành công vì: ${status}: ${message} `
          );
          return;
        }
      }
    }
  };

  const handleVerifyPassword = () => {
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
      setUrlImage(image.assets[0].uri);
    }
  };
  return (
    <View style={styles.container}>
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
                : `${urlImage}`,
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
            <Text style={{ fontSize: 16, fontWeight: "bold", color: "white" }}>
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
              style={[styles.groupInput, { height: 45, paddingHorizontal: 4 }]}
            >
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Checkbox value={false} />
                <Text style={{ fontSize: 15 }}>Nam</Text>
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Checkbox value={false} />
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
              style={styles.inputInContent}
              numberOfLines={1}
              secureTextEntry={!showPassWord.newPasswordAgain}
              value={passwordAgain}
              onChangeText={(text) => setPasswordAgain(text)}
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
      <Modal transparent={true} visible={true}>
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            left: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
          }}
        ></View>
      </Modal>
      <StatusBar style="auto" />
    </View>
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
