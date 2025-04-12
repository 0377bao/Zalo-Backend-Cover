import React, { useState, useRef } from "react";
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
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import passwordValidator from "password-validator";
import { SafeAreaView } from "react-native-safe-area-context";
import axiosConfig, { getInfoUser } from "../../utilities/axios";
import { deEncodeUser } from "../../utilities/jwt/jwt";
import { getUser } from "../../redux/slice/UserReducer";
import { useDispatch } from "react-redux";

const UpdatePassword = ({ navigation, route }) => {
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [showPassWord, setShowPassWord] = useState({
    newPassword: false,
    againPassword: false,
  });
  const inputPasswordRef = useRef();
  const dispatch = useDispatch();
  const { otp, phone } = route?.params;
  const [loading, setLoading] = useState(false);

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

  const handleUpdatePassword = async () => {
    // api find user by phone number
    try {
      setLoading(true);
      // cập nhật hoàn tất
      const res = await axiosConfig().post(
        "/user-service/api/account/change-password",
        {
          phone: phone,
          password: password,
          confirmPassword: passwordAgain,
          otp: otp,
        }
      );
      
      if (res.data.status == "OK") {
        const user = deEncodeUser(res.data.accessToken);
        // lưu trữ dữ liệu khi lấy lại mật khẩu
        Alert.alert("Thông báo", "Khôi phục mật khẩu thành công");
        navigation.navigate("Tab");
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
            accessToken: res.data.accessToken,
            refreshToken: res.data.refreshToken,
          })
        );
      }
    } catch (err) {
      setLoading(false);
      Alert.alert("Thông báo", err.response.data.message);
      console.log(err.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.header} onPress={() => navigation.goBack("")}>
        <FontAwesome6Icon
          name="arrow-left"
          size={20}
          style={{ textAlign: "left" }}
        />
      </Pressable>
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
            style={styles.inputInContent}
            numberOfLines={1}
            secureTextEntry={!showPassWord.againPassword}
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
      <View style={{ width: "100%", marginTop: 20 }}>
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
                  Đang khôi phục mật khẩu...
                </Text>
                <ActivityIndicator size={30} />
              </View>
            ) : (
              <></>
            )}
          </View>
        </View>
      </Modal>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    width: "100%",
    paddingHorizontal: 15,
    position: "relative",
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
    // backgroundColor: "#d1d6da",
  },
  textInputButton: {
    fontSize: 18,
    textAlign: "center",
  },
  header: {
    width: "100%",
    height: 70,
    backgroundColor: "white",
    paddingTop: 15,
  },
});

export default UpdatePassword;
