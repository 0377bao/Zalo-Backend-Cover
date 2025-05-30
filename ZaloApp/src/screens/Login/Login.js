import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";
import { StatusBarIOS } from "../../components";
import AntDesign from "react-native-vector-icons/AntDesign";
import axiosConfig from "../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { deEncodeUser } from "../../utilities/jwt/jwt";
import { useDispatch, useSelector } from "react-redux";
import { getUser } from "../../redux/slice/UserReducer";
import { getInfoUser } from "../../utilities/axios";
import { useSocket } from "../../context/SocketProvider";
import { getListChatUser } from "../../configs";

const Login = ({ navigation }) => {
  const [phone, setPhone] = useState("0355442321");
  const [password, setPassword] = useState("Xuan123@");
  const [isActiveButtonLogin, setIsActiveButtonLogin] = useState(false);
  const socket = useSocket();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(phone && password) setIsActiveButtonLogin(true);
  }, [])

  // khởi tạo dispatcher
  const dispatch = useDispatch();

  const handleLogin = async () => {
    try {
      setLoading(true);
      const account = await axiosConfig().post(
        "/user-service/api/account/sign-in",
        {
          phone: phone,
          password: password,
        }
      );
      console.log(account.data);
      if (account && account.data) {
        const { status, message } = account.data;
        if (status == "ERR") {
          setLoading(false);
          Alert.alert("Thông báo", "Tài khoản hoặc khẩu không chính xác!");
          return;
        } else {
          const user = deEncodeUser(account.data.accessToken);
          // đăng ký user lên socket khi đăng nhập thành công
          socket.emit("register", user.payload.userID);
          await getInfoUser(
            user.payload.userID,
            dispatch,
            getUser,
            user.payload.phone
          );
          // lưu token vào AsyncStorage
          await AsyncStorage.setItem(
            "userCurrent",
            JSON.stringify({
              userID: user.payload.userID,
              phone: user.payload.phone,
              accessToken: account.data.accessToken,
              refreshToken: account.data.refreshToken,
            })
          );
          await getListChatUser(user.payload.phone, dispatch);
          Alert.alert("Thông báo", "Đăng nhập thành công!");
          console.log("Login success", account.data);
          setLoading(false);
          navigation.navigate("Tab");
        }
      }
    } catch (err) {
      setLoading(false);
      console.log(err.response ? err.response.data : err.message);
      Alert.alert("Thông báo", "Đăng nhập không thành công!");
    }
  };

  return (
    <>
      <View style={styles.container}>
        {/* <StatusBarIOS /> */}
        <View
          style={[
            styles.header,
            {
              height: Platform.OS === "ios" ? 90 : 50,
              alignItems: Platform.OS === "ios" ? "flex-end" : "center",
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.navigate("WelcomeCarousel")}
          >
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
            onChangeText={(text) => {
              setPhone(text);
            }}
            keyboardType="phone-pad"
            numberOfLines={1}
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
            numberOfLines={1}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate("ForgotPassword")}
          >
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
                backgroundColor:
                  isActiveButtonLogin == true ? "#1068fe" : "#ccc",
              },
            
            ]}
            disabled={!isActiveButtonLogin}
            onPress={() => handleLogin()}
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

      <Modal transparent={true} visible={loading} animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              backgroundColor: "white",
              width: 100,
              height: 100,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 20,
            }}
          >
            <ActivityIndicator size={35} />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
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
