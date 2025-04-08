import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Alert,
} from "react-native";
import axiosConfig from "../../utilities/axios";
const ConfirmQRScan = ({ navigation, route }) => {
  const [countDown, setCountDown] = useState(5);
  const [activeLoginButton, setActiveLoginButton] = useState(false);
  const [openModalAccepted, setOpenModalAccepted] = useState(false);
  const [errStatus, setErrStatus] = useState(false);

  // handle count down
  useEffect(() => {
    let timeInterval = null;
    if (openModalAccepted && countDown != 0) {
      timeInterval = setInterval(() => {
        setCountDown((prev) => {
          if (prev === 1) {
            clearInterval(timeInterval);
            setActiveLoginButton(true); // active button đăng nhập trên modal
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timeInterval);
  }, [openModalAccepted]);

  useEffect(() => {
    if (errStatus == true) navigation.navigate("Tab");
  }, [errStatus]);

  const handleAcceptedLogin = async () => {
    const accessToken = route?.params?.user.accessToken;
    try {
      const res = await axiosConfig(accessToken).post(
        "/user-service/api/account/login-scan-qr",
        {
          sessionId: route?.params?.sessionId,
        }
      );
      if (res.data.status == "OK") {
        setOpenModalAccepted(false);
        navigation.navigate("Tab");
        Alert.alert("Thông báo", res.data.message);
      }
    } catch (err) {
      if (err.response) {
        Alert.alert("Thông báo", err.response.data.message);
        setErrStatus(true);
      }
    }
  };

  return (
    <View style={{ width: "100%", position: "relative", flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.imageContainer}>
          <Image
            source={require("../../../assets/img/ConfirmQRScan/ConfirmQR.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.title}>Đăng nhập Zalo bằng mã QR?</Text>

        <View style={styles.infoContainer}>
          <View style={styles.row}>
            <Text style={styles.label}>Thiết bị: </Text>
            <Text style={styles.value}>Chrome - Windows 10</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Thời gian: </Text>
            <Text style={styles.value}>11:44 - 06/04/2025</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Địa điểm: </Text>
            <Text style={styles.value}>Hồ Chí Minh, Việt Nam</Text>
          </View>
          <Text style={styles.note}>
            Bạn sẽ được yêu cầu xác thực{" "}
            <Text style={styles.bold}>sinh trắc học</Text> để bảo vệ tài khoản
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => setOpenModalAccepted(true)}
          >
            <Text style={styles.loginText}>Đăng nhập</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.declineButton}
            onPress={() => navigation.navigate("Tab")}
          >
            <Text style={styles.declineText}>Từ chối</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      <Modal transparent={true} visible={openModalAccepted}>
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            left: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
          }}
        >
          <View
            style={{
              top: "35%",
              width: "80%",
              height: 170,
              backgroundColor: "white",
              borderRadius: 20,
              alignSelf: "center",
              padding: 20,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "500",
                marginBottom: 5,
              }}
            >
              Đăng nhập trên thiết bị lạ?
            </Text>
            <Text>
              Bạn hãy luôn thận trọng trong khi đăng nhập bằng mã QR để tránh bị
              chiếm đoạt tài khoản.
            </Text>
            <View
              style={{
                height: 1,
                width: "90%",
                alignSelf: "center",
                backgroundColor: "#e7e7e7",
                marginVertical: 5,
              }}
            />
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                justifyContent: "flex-end",
                marginTop: 10,
              }}
            >
              <TouchableOpacity style={{ width: "30%", padding: 5 }}>
                <Text
                  style={{ fontWeight: "bold" }}
                  onPress={() => setOpenModalAccepted(false)}
                >
                  Quay lại
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ width: "40%", padding: 5 }}
                disabled={!activeLoginButton}
                onPress={handleAcceptedLogin}
              >
                <Text style={{ color: activeLoginButton ? "#017bff" : "#ccc" }}>
                  Đăng nhập <Text>{countDown != 0 ? countDown : ""}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  row: {
    flexDirection: "row",
    width: "100%",
    height: 30,
    gap: 50,
  },
  time: {
    fontSize: 16,
    fontWeight: "500",
    alignSelf: "flex-start",
  },
  imageContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
  image: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },
  infoContainer: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
    color: "#555",
    paddingVertical: 2,
    width: 80,
  },
  value: {
    color: "#000",
    fontWeight: "600",
    fontSize: 16,
    marginBottom: 6,
    color: "black",
    paddingVertical: 2,
  },
  note: {
    fontSize: 15,
    marginTop: 12,
    color: "#333",
  },
  bold: {
    fontWeight: "700",
  },
  buttonContainer: {
    position: "absolute",
    bottom: 30,
    left: 24,
    right: 24,
  },
  loginButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 10,
  },
  loginText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  declineButton: {
    backgroundColor: "#F1F1F1",
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
  },
  declineText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ConfirmQRScan;
