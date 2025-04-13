import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
  Platform,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import passwordValidator from "password-validator";
import { SafeAreaView } from "react-native-safe-area-context";
import axiosConfig from "../../utilities/axios";
import { useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AntDesign from "react-native-vector-icons/AntDesign";

const ChangePassword = ({ navigation, route }) => {
  const userRedux = useSelector((state) => state.userSlice.value);
  const [token, setToken] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [showPassWord, setShowPassWord] = useState({
    newPassword: false,
    againPassword: false,
    oldPassword: false,
  });
  const inputPasswordRef = useRef();
  const inputPasswordAgainRef = useRef();
  const [loading, setLoading] = useState(false);

  // lấy userCurrent từ AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const userCurrentJson = await AsyncStorage.getItem("userCurrent");
        const user = JSON.parse(userCurrentJson);

        setToken({
          phone: user.phone,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
        });
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  // set accessToken vào AsyncStorage
  const handleSetAccessToken = async (accessTokenNew) => {
    const userJson = await AsyncStorage.get("userCurrent");
    const user = JSON.parse(userJson);
    user = {
      ...user,
      accessToken: accessTokenNew,
    };
    await AsyncStorage.setItem("userCurrent", JSON.stringify(user));
  };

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

  console.log("token", token);
  console.log("userRedux", userRedux);

  const handleUpdatePassword = async () => {
    // api find user by phone number
    if (!oldPassword || !password || !passwordAgain) {
      Alert.alert("Vui lòng nhập đầy đủ thông tin!!!");
      return;
    }
    try {
      setLoading(true);
      // cập nhật hoàn tất
      const res = await axiosConfig(token.accessToken).post(
        `/user-service/api/account/change-password-token/${Number(userRedux.userID)}`,
        {
          phone: token.phone,
          password: password,
          confirmPassword: passwordAgain,
        }
      );
      console.log("Status:", res.data.status)
      if (res.data.status == "OK") {
        // lưu trữ dữ liệu khi lấy lại mật khẩu
        Alert.alert("Thông báo", "Cập nhật mật khẩu thành công");
        navigation.goBack("");
      }
    } catch (err) {
      if (err.response.data.status == "ERR") {
        // xin cấp lại accessToken
        try {
          const refreshToken = await axiosConfig(token.refreshToken).get(
            "/user-service/api/account/refreshToken"
          );
          if (refreshToken.data.status == "OK") {
            const res = await axiosConfig(refreshToken.data.accessToken).post(
              `/user-service/api/account/change-password-token/${userRedux.userID}`,
              {
                phone: token.phone,
                password: password,
                confirmPassword: passwordAgain,
              }
            );

            if (res.data.status == "OK") {
              // lưu trữ dữ liệu khi lấy lại mật khẩu
              await handleSetAccessToken(refreshToken.data.accessToken);
              Alert.alert("Thông báo", "Cập nhật mật khẩu thành công");
              navigation.goBack("");
            }
          }
        } catch (err) {
          console.log(err);
        }
      }

      Alert.alert("Thông báo", err.response.data.message);
      console.log(err);
    } finally {
      setLoading(false);
    }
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
        <TouchableOpacity onPress={() => navigation.goBack("")}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Tài khoản và bảo mật</Text>
      </View>
      <View style={styles.contentItem}>
        <Text style={styles.textOfContentItem}>Nhập mật khẩu cũ</Text>
        <View style={styles.groupInput}>
          <TextInput
            style={styles.inputInContent}
            numberOfLines={1}
            secureTextEntry={!showPassWord.oldPassword}
            value={oldPassword}
            onChangeText={(text) => setOldPassword(text)}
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
                oldPassword: !prev.oldPassword,
              }))
            }
          >
            {showPassWord.oldPassword && (
              <FontAwesome6Icon
                name="eye"
                size={20}
                style={{ textAlign: "center" }}
              />
            )}
            {!showPassWord.oldPassword && (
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
        <Text style={styles.textOfContentItem}>Nhập mật khẩu mới</Text>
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
            secureTextEntry={!showPassWord.againPassword}
            value={passwordAgain}
            onChangeText={(text) => setPasswordAgain(text)}
            onBlur={() => {
              handleVerifyPassword(passwordAgain);
              if (passwordAgain != password) {
                Alert.alert("Xác nhận mật khẩu không khớp");
                inputPasswordAgainRef.current.focus();
              }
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
                againPassword: !prev.againPassword,
              }))
            }
          >
            {showPassWord.againPassword && (
              <FontAwesome6Icon
                name="eye"
                size={20}
                style={{ textAlign: "center" }}
              />
            )}
            {!showPassWord.againPassword && (
              <FontAwesome6Icon
                name="eye-slash"
                size={20}
                style={{ textAlign: "center" }}
              />
            )}
          </Pressable>
        </View>
      </View>
      <View style={{ width: "100%", marginTop: 20, paddingHorizontal: 15 }}>
        <TouchableOpacity
          style={[
            styles.buttonAction,
            {
              backgroundColor:
                password && passwordAgain ? "#1068fe" : "#d1d6da",
            },
          ]}
          disabled={password && passwordAgain ? false : true}
          onPress={() => handleUpdatePassword()}
        >
          <Text
            style={[
              styles.textInputButton,
              {
                color: password && passwordAgain ? "white" : "#abb0b6",
              },
            ]}
          >
            Tiếp tục
          </Text>
        </TouchableOpacity>
      </View>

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
            {/* <View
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
                    Đang khôi phục mật khẩu...
                  </Text>
                  <ActivityIndicator size={30} />
                </View>
              ) : (
                <></>
              )}
            </View> */}
          </View>
        </Modal>
      )}
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    width: "100%",
    position: "relative",
  },
  contentItem: {
    width: "100%",
    marginBottom: 10,
    paddingHorizontal: 15,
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
    // backgroundColor: "#d1d6da",
  },
  textInputButton: {
    fontSize: 18,
    textAlign: "center",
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
    marginBottom: 15,
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "500",
  },
});

export default ChangePassword;
