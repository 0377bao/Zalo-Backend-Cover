import React, { useRef, useReducer, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import { SafeAreaView } from "react-native-safe-area-context";
import axiosConfig from "../../utilities/axios";
import { io } from "socket.io-client";

const Socket_URL = "http://localhost:3001";

const VerifyAccount = ({ navigation, route }) => {
  const phoneNumber = route?.params?.phoneNumber ?? "0977637656";
  const inputRef1 = useRef();
  const inputRef2 = useRef();
  const inputRef3 = useRef();
  const inputRef4 = useRef();
  const inputRef5 = useRef();
  const inputRef6 = useRef();
  const [inputPassCode, setInputPassCode] = useState({
    first: "",
    second: "",
    third: "",
    four: "",
    five: "",
    six: "",
  });
  const [isActiveButton, setIsActiveButton] = useState(false);
  const [second, setSecond] = useState(0);
  const [minutes, setMinutes] = useState(2); // tối đa 2p trên socket khi otp hết hạn
  const timeRef = useRef();

  useEffect(() => {
    timeRef.current = setInterval(() => {
      setSecond((prevSec) => {
        if (prevSec > 0) {
          return prevSec - 1;
        } else {
          if (minutes > 0) {
            setMinutes((prevMin) => prevMin - 1);
            return 59;
          } else {
            Alert.alert(
              "Thông báo",
              "Mã xác thực đã hết hạn\nVui lòng nhập mã mới"
            );
            clearInterval(timeRef.current);
            return 0;
          }
        }
      });
    }, 1000);

    return () => clearInterval(timeRef.current);
  }, [minutes]);

  // lắng nghe mã xác thực hết hạn trên socket
  useEffect(() => {
    const newSocket = io(Socket_URL);
    newSocket.on(`otp-expired-${"+84" + phoneNumber.slice(1)}`, (data) => {
      Alert.alert("Thông báo", data.message);
    });
    return () => {
      newSocket.disconnect();
    };
  }, []);

  // logic handle request passcode
  const handleRequestPassCodeAgain = async () => {
    // call api here
    setMinutes(2);
    setSecond(0);
    try {
      // const sms = await axiosConfig().post(
      //   "/user-service/api/account/send-otp",
      //   {
      //     toPhone: inputValue,
      //   }
      // );
      // if (sms.data.status == "OK")
      //   Alert.alert("Thông báo", "Gửi lại mã thành công");
    } catch (err) {
      console.log(err);
    }
  };

  // logic handle accept continue when have a passcode
  const handleActionButtonContinue = async () => {
    const inputValuePassCode =
      inputPassCode.first +
      inputPassCode.second +
      inputPassCode.third +
      inputPassCode.four +
      inputPassCode.five +
      inputPassCode.six;
    try {
      const passCodeFromServer = await axiosConfig().post(
        "/user-service/api/account/confirm-otp",
        { phone: phoneNumber, otp: inputValuePassCode }
      );
      if (passCodeFromServer.data.status == "OK") {
        clearInterval(timeRef.current);
        navigation.navigate("UpdateAccount", { phone: phoneNumber });
      }
      
      // const passCodeFromServer = await axiosConfig().post(
      //   "/user-service/api/account/confirm-otp",
      //   { phone: phoneNumber, otp: inputValuePassCode }
      // );
      // if (passCodeFromServer.data.status == "OK") {
      //   clearInterval(timeRef.current);
      //   navigation.navigate("UpdateAccount", { phone: phoneNumber });
      // }
      clearInterval(timeRef.current);
      if (route?.params?.nameScreen) navigation.navigate("UpdatePassword");
      else navigation.navigate("UpdateAccount", { phone: phoneNumber });
    } catch (err) {
      if (err.response) Alert.alert("Thông báo", err.response.data.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        <Pressable style={styles.header} onPress={() => navigation.goBack("")}>
          <FontAwesome6Icon name="arrow-left" size={20} />
        </Pressable>
        <View style={styles.content}>
          <View style={styles.headerContent}>
            <Text
              style={{ fontSize: 17, fontWeight: "bold", textAlign: "center" }}
            >
              Nhập mã xác thực
            </Text>
            <Text style={{ fontSize: 15, textAlign: "center", marginTop: 10 }}>
              Nhập dãy 6 số được gửi đến số điện thoại này{" "}
            </Text>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "bold",
                textAlign: "center",
                marginBottom: 15,
              }}
            >
              {phoneNumber}
            </Text>
          </View>
          <View style={styles.passcodeGroup}>
            <TextInput
              style={styles.passcodeItem}
              ref={inputRef1}
              value={inputPassCode.first}
              onChangeText={(text) => {
                setInputPassCode((prev) => ({ ...prev, first: text }));
                if (text != "") inputRef2.current.focus();
              }}
              maxLength={1}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.passcodeItem}
              ref={inputRef2}
              value={inputPassCode.second}
              onChangeText={(text) => {
                setInputPassCode((prev) => ({ ...prev, second: text }));
                if (text != "") inputRef3.current.focus();
                else inputRef1.current.focus();
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  if (inputPassCode.first != "")
                    setInputPassCode((prev) => ({ ...prev, first: "" }));
                  inputRef1.current.focus();
                }
              }}
              maxLength={1}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.passcodeItem}
              ref={inputRef3}
              value={inputPassCode.third}
              onChangeText={(text) => {
                setInputPassCode((prev) => ({ ...prev, third: text }));
                if (text != "") inputRef4.current.focus();
                else inputRef2.current.focus();
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  if (inputPassCode.second != "")
                    setInputPassCode((prev) => ({ ...prev, second: "" }));
                  inputRef2.current.focus();
                }
              }}
              maxLength={1}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.passcodeItem}
              ref={inputRef4}
              value={inputPassCode.four}
              onChangeText={(text) => {
                setInputPassCode((prev) => ({ ...prev, four: text }));
                if (text != "") inputRef5.current.focus();
                else inputRef3.current.focus();
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  if (inputPassCode.third != "")
                    setInputPassCode((prev) => ({ ...prev, third: "" }));
                  inputRef3.current.focus();
                }
              }}
              maxLength={1}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.passcodeItem}
              ref={inputRef5}
              value={inputPassCode.five}
              onChangeText={(text) => {
                setInputPassCode((prev) => ({ ...prev, five: text }));
                if (text != "") inputRef6.current.focus();
                else inputRef4.current.focus();
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  if (inputPassCode.four != "")
                    setInputPassCode((prev) => ({ ...prev, four: "" }));
                  inputRef4.current.focus();
                }
              }}
              maxLength={1}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.passcodeItem}
              ref={inputRef6}
              value={inputPassCode.six}
              onChangeText={(text) => {
                setInputPassCode((prev) => ({ ...prev, six: text }));
                if (text == "") {
                  inputRef5.current.focus();
                  setIsActiveButton(false);
                } else setIsActiveButton(true);
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace") {
                  if (inputPassCode.five != "")
                    setInputPassCode((prev) => ({ ...prev, five: "" }));
                  inputRef5.current.focus();
                }
              }}
              maxLength={1}
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "100%" }}>
            <TouchableOpacity
              style={[
                styles.buttonAction,
                {
                  backgroundColor: isActiveButton ? "#1068fe" : "#d1d6da",
                },
              ]}
              onPress={() => handleActionButtonContinue()}
              disabled={!isActiveButton}
            >
              <Text
                style={[
                  styles.textInputButton,
                  {
                    color: isActiveButton ? "white" : "#abb0b6",
                  },
                ]}
              >
                Tiếp tục
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              height: 40,
              alignItems: "center",
              justifyContent: "center",
              marginTop: 10,
            }}
          >
            <Text>Thời gian còn lại: </Text>
            <Text style={{ fontSize: 15, color: "red" }}>
              0{minutes}:{second < 10 ? `0${second}` : second}
            </Text>
          </View>
          <View style={styles.footer}>
            <Text style={{ fontSize: 14 }}>Bạn không nhận được mã?</Text>
            <Pressable
              style={{
                backgroundColor: "white",
                height: 40,
                width: 60,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => handleRequestPassCodeAgain()}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  color: "#0f6cf7",
                  textDecorationLine: "underline",
                }}
              >
                Gửi lại
              </Text>
            </Pressable>
          </View>
        </View>
        <StatusBar style="auto" />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 15,
    width: "100%",
    backgroundColor: "white",
  },
  header: {
    width: "100%",
    height: 80,
    backgroundColor: "white",
    paddingTop: 15,
  },
  content: {
    flex: 2,
    backgroundColor: "white",
    flexDirection: "column",
  },
  headerContent: {
    flexDirection: "column",
    width: "100%",
  },
  passcodeGroup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 30,
    marginTop: 10,
  },
  passcodeItem: {
    width: 40,
    height: 50,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#bebebe",
    fontSize: 25,
    textAlign: "center",
  },
  buttonAction: {
    height: 50,
    borderRadius: 50,
    borderColor: "transparent",
    borderWidth: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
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
    height: 40,
    gap: 5,
  },
});

export default VerifyAccount;
