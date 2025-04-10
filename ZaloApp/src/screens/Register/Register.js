import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  StatusBar,
  TextInput,
  TouchableOpacity,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import Checkbox from "expo-checkbox";
import { ValidatePhoneNumber } from "../../utilities/validation";
import { SafeAreaView } from "react-native-safe-area-context";
import axiosConfig from "../../utilities/axios";

const Register = ({ navigation, route }) => {
  const [inputValue, setInputValue] = useState("");
  const [checkBoxRuleOption, setCheckBoxRuleOption] = useState(false);
  const [checkBoxSocialOption, setCheckBoxSocialOption] = useState(false);
  const [isShowModal, setIsShowModal] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const handleRegisterPhoneNumber = () => {
    if (!checkBoxRuleOption || !checkBoxSocialOption) {
      Alert.alert(
        "Thông báo",
        "Vui lòng đồng ý với các điều khoản của ứng dụng!"
      );
      return;
    }
    if (inputValue == "")
      Alert.alert("Thông báo", "Vui lòng số điện thoại đăng ký!");
    else {
      const message = ValidatePhoneNumber(inputValue);
      if (message === "success") {
        setIsShowModal(true);
        // chuyển trang
      } else {
        Alert.alert("Thông báo", message);
        return;
      }
    }
  };

  const handleCheckPhoneExist = async (phone) => {
    try {
      const response = await axiosConfig().get(
        `/user-service/api/account/checkPhoneExists/${phone}`
      );
      const { message } = response.data;
      if (message == "Phone number does not exist") return false;
      else if (message == "Phone number already exists") return true;
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        {/** Header */}
        <Pressable style={styles.header} onPress={() => navigation.goBack("")}>
          <FontAwesome6Icon
            name="arrow-left"
            size={20}
            style={{ textAlign: "left" }}
          />
        </Pressable>
        {/** Content */}
        <View style={styles.content}>
          <View style={{ width: "100%", alignItems: "center" }}>
            <Text
              style={{
                color: "black",
                fontSize: 18,
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              Nhập số điện thoại
            </Text>
            <View style={styles.groupInput}>
              <View style={styles.regionPhoneInput}>
                <Text style={{ fontSize: 15 }}>+84</Text>
                <FontAwesome6Icon
                  name="chevron-down"
                  size={15}
                  color={"#638ffc"}
                />
              </View>
              <View
                style={{
                  width: "80%",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <TextInput
                  style={styles.inputPhoneNumber}
                  placeholder=""
                  keyboardType="numeric"
                  numberOfLines={1}
                  value={inputValue}
                  onChangeText={(text) => {
                    setInputValue(text);
                  }}
                />
                {inputValue && (
                  <Pressable
                    style={{
                      width: "10%",
                      height: "100%",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    onPress={() => setInputValue("")}
                  >
                    <FontAwesome6Icon
                      name="circle-xmark"
                      size={10}
                      color={"black"}
                      style={{ textAlign: "center" }}
                    />
                  </Pressable>
                )}
              </View>
            </View>
          </View>
          {/** option for create account */}
          <View style={styles.optionGroup}>
            <View style={styles.optionItemInGroup}>
              <Checkbox
                style={styles.checkboxStyle}
                value={checkBoxRuleOption}
                onValueChange={() => setCheckBoxRuleOption((prev) => !prev)}
              />
              <View style={styles.groupTextItemInOptionGroup}>
                <Text style={{ fontSize: 14 }}>Tôi đồng ý với </Text>
                <Text style={{ color: "#006cf9", fontSize: 14 }}>
                  các điều khoản sử dụng Zalo
                </Text>
              </View>
            </View>
            <View style={styles.optionItemInGroup}>
              <Checkbox
                style={styles.checkboxStyle}
                value={checkBoxSocialOption}
                onValueChange={() => setCheckBoxSocialOption((prev) => !prev)}
              />
              <View style={styles.groupTextItemInOptionGroup}>
                <Text style={{ fontSize: 14 }}>Tôi đồng ý với </Text>
                <Text style={{ color: "#006cf9", fontSize: 14 }}>
                  điều khoản Mạng xã hội của Zalo
                </Text>
              </View>
            </View>
          </View>
          <View style={{ width: "100%" }}>
            <TouchableOpacity
              style={[
                styles.buttonAction,
                {
                  backgroundColor: inputValue ? "#1068fe" : "#d1d6da",
                },
              ]}
              disabled={inputValue != "" ? false : true}
              onPress={() => handleRegisterPhoneNumber()}
            >
              <Text
                style={[
                  styles.textInputButton,
                  {
                    color: inputValue ? "white" : "#abb0b6",
                  },
                ]}
              >
                Tiếp tục
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.footer}>
          <Text style={{ fontSize: 16 }}>Bạn đã có tài khoản?</Text>
          <Pressable onPress={() => navigation.navigate("Login")}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                color: "#0f6cf7",
              }}
            >
              Đăng nhập ngay
            </Text>
          </Pressable>
        </View>

        <Modal
          transparent={true}
          visible={isShowModal}
          onRequestClose={() => setIsShowModal(false)}
        >
          <View
            style={{
              flex: 1,
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                width: 270,
                height: 235,
                backgroundColor: "white",
                borderRadius: 10,
                padding: 15,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: "bold" }}>
                Nhập mã xác thực qua số {inputValue}
              </Text>
              <Text style={{ fontSize: 15, marginTop: 8, marginBottom: 20 }}>
                Zalo sẽ gửi mã xác thực cho bạn qua số điện thoại này
              </Text>
              <View style={{ width: "100%" }}>
                <View
                  style={{
                    height: 1,
                    width: "100%",
                    backgroundColor: "#e7e7e7",
                  }}
                />
                <Pressable
                  style={{
                    width: "100%",
                    height: 50,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 5,
                    borderBottomWidth: 1,
                    borderBottomColor: "#e7e7e7",
                  }}
                  onPress={async () => {
                    setIsLoading(true);
                    try {
                      const checkPhone = await handleCheckPhoneExist(
                        inputValue
                      );
                      console.log(checkPhone);
                      console.log(inputValue);
                      if (!checkPhone) {
                        // gửi mã xác thực
                        // const sms = await axiosConfig().post(
                        //   "/user-service/api/account/send-otp",
                        //   {
                        //     toPhone: inputValue,
                        //   }
                        // );
                        // console.log(sms.data);
                        navigation.navigate("VerifyAccount", {
                          phoneNumber: inputValue,
                        });
                        setIsShowModal(false);
                      } else {
                        Alert.alert(
                          "Thông báo",
                          "Số điện thoại đã tồn tại. Vui lòng đổi số khác"
                        );
                        return;
                      }
                    } catch (err) {
                      Alert.alert("Thông báo", err.message);
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      textAlign: "center",
                      color: "#0769ff",
                      fontWeight: "bold",
                      width: "100%",
                    }}
                  >
                    Tiếp tục
                  </Text>
                </Pressable>
                <Pressable
                  style={{
                    width: "100%",
                    height: 50,
                    alignItems: "center",
                    justifyContent: "center",

                    marginBottom: 5,
                  }}
                  onPress={() => setIsShowModal(false)}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      textAlign: "center",
                      fontWeight: "bold",
                    }}
                  >
                    Đổi số khác
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal transparent={true} visible={isLoading} animationType="fade">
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
              {isLoading ? (
                <View>
                  <Text
                    style={{
                      fontSize: 25,
                      fontWeight: "500",
                      marginBottom: 12,
                    }}
                  >
                    Đang gửi mã xác thực...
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
    </KeyboardAvoidingView>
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
  header: {
    width: "100%",
    height: 80,
    backgroundColor: "white",
    paddingTop: 15,
  },
  content: {
    flex: 2,
    width: "100%",
    backgroundColor: "white",
    flexDirection: "column",
    alignItems: "center",
  },
  groupInput: {
    width: "100%",
    flexDirection: "row",
    borderColor: "#638ffc",
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 20,
    height: 45,
  },
  regionPhoneInput: {
    width: "20%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRightColor: "#cbdff7",
    borderRightWidth: 1,
  },
  inputPhoneNumber: {
    width: "90%",
    fontSize: 16,
    color: "black",
    paddingLeft: 8,
  },
  optionGroup: {
    width: "100%",
    flexDirection: "column",
    marginTop: 20,
    marginBottom: 20,
  },
  optionItemInGroup: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 15,
  },
  groupTextItemInOptionGroup: {
    flexDirection: "row",
  },
  checkboxStyle: {
    borderRadius: 5,
    borderColor: "#c0c5c8",
    width: 25,
    height: 25,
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
  footer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 70,
    gap: 5,
  },
});

export default Register;
