import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  Pressable,
  FlatList,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; // nếu bạn muốn có icon quay lại
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import axiosConfig from "../../../utilities/axios";
import { useDispatch, useSelector } from "react-redux";
import {
  addMemberToGroup,
  addNewMessageInListMessageChatItem,
  approveMemberToGroup,
  updateTypeConversation,
} from "../../../redux/slice/ChatReducer";
import { TouchableOpacity } from "react-native";
import { useSocket } from "../../../context/SocketProvider";

const Approve = ({ navigation, route }) => {
  const item = useSelector((state) => state.chatSlice.chatItem);
  const [isApprovalEnabled, setIsApprovalEnabled] = useState(() =>
    item.type == "public" ? false : true
  );

  const { user } = route?.params;
  const dispatch = useDispatch();
  const socket = useSocket();

  const toggleSwitch = async () => {
    setIsApprovalEnabled((previousState) => !previousState);
    const typeChat = item.type == "public" ? "private" : "public";
    try {
      const res = await axiosConfig(user.accessToken).post(
        `/chat-service/api/chat/update-type-chat/${user.userID}`,
        {
          chatID: item.chatID,
          type: typeChat,
          phoneSender: user.phone,
        }
      );
      if (res.data.status == "OK") {
        dispatch(
          updateTypeConversation({
            chatID: item.chatID,
            updateAt: res.data.chatUpdate.updateAt,
            createAt: res.data.chatUpdate.createAt,
            type: res.data.chatUpdate.type,
          })
        );
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    socket.on("There's an incoming message", handleAddNewNotify);
    return () => {
      socket.off("There's an incoming message", handleAddNewNotify);
    };
  }, []);

  const handleAddNewNotify = (message) => {
    dispatch(
      addNewMessageInListMessageChatItem({
        ...message,
        isMessageRevoke: false,
        isPinned: false,
      })
    );
  };

  const handleApproveMember = (itemApprove) => {
    socket.emit("approval member to group chat", {
      phoneSender: user.phone,
      chatID: item.chatID,
      phoneApproval: itemApprove.phone,
      userID: user.userID,
      token: user.accessToken,
    });

    dispatch(
      approveMemberToGroup({
        chatID: item.chatID,
        phoneMemberAdd: itemApprove,
      })
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack("")}
          style={{
            width: 40,
            height: 40,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FontAwesome6Icon
            name="chevron-left"
            size={20}
            color="white"
            style={{ textAlign: "center" }}
          />
        </Pressable>

        <Text style={styles.headerTitle}>Duyệt thành viên</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Cài đặt */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cài đặt</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingText}>Duyệt thành viên</Text>
            <Switch
              trackColor={{ false: "#767577", true: "#81b0ff" }}
              thumbColor={isApprovalEnabled ? "#007bff" : "#f4f3f4"}
              onValueChange={toggleSwitch}
              value={isApprovalEnabled}
            />
          </View>
          <Text style={styles.description}>
            Khi bật, yêu cầu tham gia phải được duyệt bởi trưởng hoặc phó nhóm
          </Text>
        </View>

        {/* Yêu cầu tham gia */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yêu cầu tham gia</Text>

          {item.memberWaitApproval.length > 0 ? (
            <FlatList
              data={item.memberWaitApproval}
              renderItem={({ item }) => (
                <View
                  style={{
                    width: "100%",
                    borderWidth: 1,
                    borderColor: "#e7e7e7",
                    borderRadius: 10,
                    marginVertical: 7,
                    paddingHorizontal: 16,
                    paddingVertical: 7,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Image
                      source={{
                        uri:
                          item.avatar ||
                          "https://images2.thanhnien.vn/528068263637045248/2024/1/25/e093e9cfc9027d6a142358d24d2ee350-65a11ac2af785880-17061562929701875684912.jpg",
                      }}
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 25,
                        objectFit: "cover",
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 17,
                        fontWeight: "400",
                        marginLeft: 15,
                      }}
                    >
                      {item.name}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-around",
                      alignItems: "center",
                      marginTop: 14,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        width: 100,
                        height: 35,
                        borderRadius: 10,
                        backgroundColor: "#e7e7e7",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ textAlign: "center", fontSize: 15 }}>
                        Từ chối
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        width: 100,
                        height: 35,
                        borderRadius: 10,
                        backgroundColor: "#0099ff",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onPress={() => handleApproveMember(item)}
                    >
                      <Text
                        style={{
                          textAlign: "center",
                          fontSize: 15,
                          color: "white",
                        }}
                      >
                        Đồng ý
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.emptyText}>Chưa có yêu cầu tham gia nào</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default Approve;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#0099ff",
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 10,
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#666",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    padding: 12,
    borderRadius: 8,
  },
  settingText: {
    fontSize: 16,
    color: "#000",
  },
  description: {
    fontSize: 13,
    color: "#888",
    marginTop: 4,
  },
  subTitle: {
    fontSize: 14,
    color: "#333",
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    color: "#aaa",
    marginTop: 8,
  },
});
