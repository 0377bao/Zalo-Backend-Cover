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
  const [passCodeFromServer, setPassCodeFromServer] = useState("123456");

  useEffect(() => {
    inputRef1.current.focus();
  }, []);

  // logic handle request passcode
  const handleRequestPassCodeAgain = () => {
    // call api here
  };

  // logic handle accept continue when have a passcode
  const handleActionButtonContinue = () => {
    const inputValuePassCode =
      inputPassCode.first +
      inputPassCode.second +
      inputPassCode.third +
      inputPassCode.four +
      inputPassCode.five +
      inputPassCode.six;
    if (passCodeFromServer != inputValuePassCode)
      Alert.alert(
        "Thông báo",
        "Mã xác thực không chính xác. Vui lòng kiểm tra lại!"
      );
    else {
      console.log("correct");
      navigation.navigate("UpdateAccount", { phone: phoneNumber });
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
          <View style={styles.footer}>
            <Text style={{ fontSize: 14 }}>Bạn không nhận được mã?</Text>
            <Pressable onPress={() => handleRequestPassCodeAgain()}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  color: "#0f6cf7",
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
    height: 70,
    gap: 5,
  },
});

export default VerifyAccount;
