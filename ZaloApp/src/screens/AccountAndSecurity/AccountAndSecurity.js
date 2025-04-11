import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Platform,
  Image,
  Pressable,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import AntDesign from "react-native-vector-icons/AntDesign";
const { useSelector } = require("react-redux");
const AccountSecurityScreen = ({ navigation, route }) => {
  const user = useSelector((state) => state.userSlice.value);

  return (
    <ScrollView style={styles.container}>
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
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
        <Text style={styles.headerText}>Tài khoản và bảo mật</Text>
      </View>
      {/* Phần Tài khoản */}
      <View style={{ padding: 16 }}>
        <Text style={styles.sectionTitle}>Tài khoản</Text>

        <TouchableOpacity
          style={styles.row}
          onPress={() => navigation.navigate("ViewProfile")}
        >
          <View
            style={[
              styles.rowContent,
              {
                flexDirection: "row",
                height: 80,
                borderWidth: 1,
                borderColor: "#eee",
                borderRadius: 10,
              },
            ]}
          >
            <View
              style={[
                styles.rowLeft,
                { justifyContent: "center", alignItems: "center" },
              ]}
            >
              <Image
                source={
                  user.avatar
                    ? { uri: user.avatar }
                    : require("../../../assets/img/Profile/Default profile.jpg")
                }
                style={{ height: 60, width: 60, borderRadius: 30 }}
              />
            </View>
            <View
              style={[
                styles.rowBetween,
                {
                  flexDirection: "column",
                  width: "65%",
                  height: "100%",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  paddingHorizontal: 20,
                  gap: 5,
                },
              ]}
            >
              <Text
                style={[
                  styles.label,
                  { fontSize: 13, fontWeight: "0", color: "#888" },
                ]}
              >
                Thông tin cá nhân
              </Text>
              <Text
                style={[styles.value, { marginLeft: 0, fontWeight: "bold" }]}
              >
                {user.name}
              </Text>
            </View>
            <View
              style={[
                styles.rowRight,
                {
                  justifyContent: "center",
                  alignItems: "center",
                  width: "10%",
                },
              ]}
            >
              <Ionicons name="chevron-forward-outline" size={25} color="#888" />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.row}>
          <Feather name="phone" size={20} color="#333" />
          <View
            style={{ flexDirection: "column", width: "100%", paddingLeft: 12 }}
          >
            <Text style={styles.label}>Số điện thoại</Text>
            <Text style={[styles.value, { marginLeft: 0, color: "#888" }]}>
              {user.phone}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.row}>
          <Feather name="mail" size={20} color="#333" />
          <View
            style={{ flexDirection: "column", width: "100%", paddingLeft: 12 }}
          >
            <Text style={styles.label}>Email</Text>
            <Text
              style={[
                styles.value,
                { marginLeft: 0, color: "#888", fontSize: 14 },
              ]}
            >
              Chưa liên kết
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.row}>
          <Feather name="user-check" size={20} color="#333" />

          <Text style={styles.placeholder}>Chưa định danh</Text>
        </View>

        <View style={styles.row}>
          <MaterialCommunityIcons name="qrcode" size={20} color="#333" />
          <Text style={styles.value}>Mã QR của tôi</Text>
        </View>
        <Pressable
          style={styles.row}
          onPress={() => navigation.navigate("ChangePassword")}
        >
          <MaterialCommunityIcons name="onepassword" size={20} color="#333" />
          <Text style={styles.value}>Đổi mật khẩu</Text>
        </Pressable>

        <View style={styles.separator} />

        {/* Phần Bảo mật */}
        <Text style={styles.sectionTitle}>Bảo mật</Text>

        <TouchableOpacity style={styles.row}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#FF9500" />
          <View style={[styles.rowContent, { marginLeft: 12 }]}>
            <Text style={styles.label}>Kiểm tra bảo mật</Text>
            <Text style={styles.warning}>3 vấn đề bảo mật cần xử lý</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.row}>
          <Ionicons name="lock-closed-outline" size={20} color="#333" />
          <Text style={styles.value}>Khoá Zalo - Đang tắt</Text>
        </View>

        <View style={styles.separator} />

        {/* Phần Đăng nhập */}
        <Text style={styles.sectionTitle}>Đăng nhập</Text>

        <View style={styles.rowBetween}>
          <Text style={styles.label}>Bảo mật 2 lớp</Text>
          <Switch value={true} />
        </View>

        <View style={styles.row}>
          <Ionicons name="phone-portrait-outline" size={20} color="#333" />
          <Text style={styles.value}>Thiết bị đăng nhập</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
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
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#007AFF",
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  rowContent: {
    width: "100%",
  },
  rowLeft: {
    width: "25%",
    height: "100%",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    alignItems: "center",
  },
  label: {
    fontWeight: "500",
    fontSize: 15,
    color: "#000",
  },
  value: {
    marginLeft: 12,
    fontSize: 15,
    color: "#000",
  },
  placeholder: {
    marginLeft: 12,
    color: "#888",
    fontSize: 15,
  },
  warning: {
    color: "#FF9500",
    fontSize: 13,
    marginTop: 4,
  },
  separator: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },
});

export default AccountSecurityScreen;
