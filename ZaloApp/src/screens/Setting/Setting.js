import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  Platform,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { useDispatch } from "react-redux";
import { resetNotify } from "../../redux/slice/NotifyAddFriendReducer";
import { resetNotifyMessage } from "../../redux/slice/ChatReducer";

const flatListData = [
  {
    icon: "shield-checkmark-outline",
    title: "Tài khoản và bảo mật",
    navigation: "AccountAndSecurity",
  },
  { icon: "lock-closed-outline", title: "Quyền riêng tư", navigation: "" },
  { isSpacer: true },

  { icon: "time-outline", title: "Dữ liệu trên máy", navigation: "" },
  { icon: "sync-outline", title: "Sao lưu và khôi phục", navigation: "" },
  { isSpacer: true },

  { icon: "notifications-outline", title: "Thông báo", navigation: "" },
  { icon: "chatbubble-outline", title: "Tin nhắn", navigation: "SettingMessage" },
  { icon: "call-outline", title: "Cuộc gọi", navigation: "" },
  { icon: "document-text-outline", title: "Nhật ký", navigation: "" },
  { icon: "person-outline", title: "Danh bạ", navigation: "" },
  { isSpacer: true },

  {
    icon: "color-palette-outline",
    title: "Giao diện và ngôn ngữ",
    navigation: "",
  },
  {
    icon: "information-circle-outline",
    title: "Thông tin về Zalo",
    navigation: "",
  },
  { icon: "help-circle-outline", title: "Liên hệ hỗ trợ", navigation: "" },
  { isSpacer: true },

  { icon: "repeat-outline", title: "Chuyển tài khoản", navigation: "" },
];

const SettingsScreen = ({ navigation, route }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const dispatch = useDispatch();

  const handleLogout = () => {
    setModalVisible(true);
  };

  const confirmLogout = () => {
    setModalVisible(false);
    dispatch(resetNotify());
    dispatch(resetNotifyMessage());
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  return (
    <View style={styles.container}>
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
        <Text style={styles.headerText}>Cài đặt</Text>
      </View>
      <FlatList
        data={flatListData}
        keyExtractor={(item, index) =>
          item.title ? item.title + index : "spacer-" + index
        }
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          if (item.isSpacer) {
            return (
              <View
                style={{ height: 3, width: "100%", backgroundColor: "#ccc" }}
              />
            );
          }

          return (
            <TouchableOpacity
              style={styles.item}
              onPress={() => {
                if (item.navigation) navigation.navigate(item.navigation);
              }}
            >
              <Ionicons
                name={item.icon}
                size={23}
                color="#007AFF"
                style={styles.icon}
              />
              <Text style={styles.title}>{item.title}</Text>
            </TouchableOpacity>
          );
        }}
        ListFooterComponent={
          <View style={styles.logoutContainer}>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={22}
                color="black"
                style={{ marginRight: 3, transform: [{ scaleX: -1 }] }}
              />
              <Text style={styles.logoutText}>Đăng xuất</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <Modal transparent visible={modalVisible} animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Ionicons
              name="information-circle-outline"
              size={32}
              color="#007AFF"
            />
            <Text style={styles.modalTitle}>
              Hãy sao lưu tin nhắn văn bản trước khi đăng xuất
            </Text>
            <Text style={styles.modalText}>
              Khi đổi máy, bạn sẽ xem được đầy đủ tin nhắn văn bản
            </Text>

            <TouchableOpacity style={styles.backupButton}>
              <Text style={styles.backupText}>Sao lưu</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logoutButtonConfirm}
              onPress={confirmLogout}
            >
              <Text style={styles.logoutText}>Đăng xuất</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#faf9ff",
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
  list: {
    paddingBottom: 40,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomColor: "#eee",
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  icon: {
    marginRight: 16,
  },
  title: {
    fontSize: 16,
  },
  sectionSpacing: {
    height: 5,
    backgroundColor: "#f6f6f6",
    width: "100%",
  },
  logoutContainer: {
    marginTop: 32,
    alignItems: "center",
  },
  logoutButton: {
    backgroundColor: "#ccc",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 20,
    width: "90%",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  logoutText: {
    color: "black",
    fontSize: 14,
    fontWeight: "600",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "#00000066",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    width: "85%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 12,
  },
  modalText: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginVertical: 8,
  },
  backupButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },
  backupText: {
    color: "#fff",
    fontWeight: "600",
  },
  logoutButtonConfirm: {
    backgroundColor: "#F0F0F0",
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },
  logoutText: {
    color: "#333",
    fontWeight: "600",
  },
});
