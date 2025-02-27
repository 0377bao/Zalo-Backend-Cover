import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";

const UpdateAccount = ({ navigation, route }) => {
  const [showPassWord, setShowPassWord] = useState({
    newPassword: false,
    newPasswordAgain: false,
  });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");

  const handleActionButtonContinue = () => {
    if (username == "") {
      Alert.alert("Thống báo", "Vui lòng nhập tên tài khoản!");
      return;
    } else if (password == "") {
      Alert.alert("Thông báo", "Vui lòng nhập mật khẩu");
      return;
    } else if (passwordAgain == "") {
      Alert.alert("Thông báo", "Vui lòng xác nhận lại mật khẩu");
      return;
    } else if (password != passwordAgain) {
      Alert.alert(
        "Thống báo",
        "Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại!"
      );
      return;
    } else {
      navigation.navigate("Tab");
    }
  };
  return (
    <View style={styles.container}>
      <Pressable style={styles.header} onPress={() => navigation.goBack("")}>
        <FontAwesome6Icon name="arrow-left" size={20} />
      </Pressable>
      <View style={styles.content}>
        <View style={styles.contentItem}>
          <Text style={styles.textOfContentItem}>Nhập tên tài khoản</Text>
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
        <View style={styles.contentItem}>
          <Text style={styles.textOfContentItem}>Nhập mật khẩu</Text>
          <View style={styles.groupInput}>
            <TextInput
              style={styles.inputInContent}
              numberOfLines={1}
              secureTextEntry={!showPassWord.newPassword}
              value={password}
              onChangeText={(text) => setPassword(text)}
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
});

export default UpdateAccount;
