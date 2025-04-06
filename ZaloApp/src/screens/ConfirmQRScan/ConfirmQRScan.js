import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView } from "react-native";
const ConfirmQRScan = () => {
  return (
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
          Bạn sẽ được yêu cầu xác thực <Text style={styles.bold}>sinh trắc học</Text> để bảo vệ tài khoản
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.loginButton}>
          <Text style={styles.loginText}>Đăng nhập</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.declineButton}>
          <Text style={styles.declineText}>Từ chối</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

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
