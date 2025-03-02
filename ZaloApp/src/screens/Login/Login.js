import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
} from "react-native";
import { StatusBarIOS } from "../../components";
import AntDesign from "react-native-vector-icons/AntDesign";

const Login = ({ navigation }) => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isActiveButtonLogin, setIsActiveButtonLogin] = useState(false);

  return (
    <View style={styles.container}>
      {/* <StatusBarIOS /> */}

      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 80 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Đăng nhập</Text>
      </View>

      <View
        style={{
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          height: 40,
          backgroundColor: "#faf9ff",
        }}
      >
        <Text style={styles.instruction}>
          Vui lòng nhập số điện thoại và mật khẩu để đăng nhập
        </Text>
      </View>

      <View style={{ paddingHorizontal: 10 }}>
        <TextInput
          style={styles.input}
          placeholder="Số điện thoại"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="Mật khẩu"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (phone != "") {
              if (text == "") setIsActiveButtonLogin(false);
              else setIsActiveButtonLogin(true);
            }
          }}
          secureTextEntry
        />
        <TouchableOpacity>
          <Text style={styles.forgotPassword}>Lấy lại mật khẩu</Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          width: "100%",
          height: 35,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={[
            styles.loginButton,
            {
              backgroundColor: isActiveButtonLogin == true ? "#1068fe" : "#ccc",
            },
          ]}
          disabled={!phone || !password}
          onPress={() => navigation.navigate("ChatList")}
        >
          <Text style={styles.loginText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          width: "100%",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <Text style={styles.footer}>Các câu hỏi thường gặp</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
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
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "500",
  },
  instruction: {
    marginVertical: 10,
    color: "#000",
  },
  input: {
    borderBottomWidth: 0.5,
    borderBottomColor: "#ccc",
    marginBottom: 15,
    paddingVertical: 8,
    fontSize: 16,
    height: 45,
  },
  forgotPassword: {
    color: "#0099FF",
    textAlign: "left",
    marginBottom: 25,
    marginTop: 4,
  },
  loginButton: {
    backgroundColor: "#ccc",
    alignItems: "center",
    borderRadius: 5,
    height: 40,
    width: "50%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 30,
  },
  loginText: {
    color: "white",
    fontSize: 16,
  },
  footer: {
    textAlign: "center",
    color: "gray",
    marginTop: 30,
    textDecorationLine: "underline",
  },
});

export default Login;
