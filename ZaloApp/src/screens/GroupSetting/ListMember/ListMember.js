import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ModalAddFriendMember from "../ModalAddFriendMember/ModalAddFriendMember";
import { useDispatch, useSelector } from "react-redux";
import axiosConfig from "../../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSocket } from "../../../context/SocketProvider";
import { getListChatUser } from "../../../configs";
import {
  addNewMessageInListMessageChatItem,
  initChatItem,
  removeMemberInGroup,
} from "../../../redux/slice/ChatReducer";

export default function ListMember({ navigation, route }) {
  const item = useSelector((state) => state.chatSlice.chatItem);
  const [showModalAddFriend, setShowModalAddFriend] = useState(false);
  const [listFriendUser, setListFriendUser] = useState([]);
  const user = useSelector((state) => state.userSlice.value);
  const phoneMemberArr = item.member.map((item) => item.phone);
  const [userParsed, setUserParsed] = useState({});

  const socket = useSocket();
  const dispatch = useDispatch();

  useEffect(() => {
    (async () => {
      try {
        const res = await axiosConfig().get(
          `/user-service/api/friend/getFriends/${user.userID}`
        );
        const userJson = await AsyncStorage.getItem("userCurrent");
        const userJsonParse = JSON.parse(userJson);
        if (userJsonParse) setUserParsed(userJsonParse);
        if (res.data.status == "OK") {
          const listFriendBeAccepted =
            res.data.friends.filter(
              (item) => !phoneMemberArr.includes(item.phone)
            ) || [];
          setListFriendUser(listFriendBeAccepted);
        }
      } catch (err) {
        console.log("Lỗi lấy danh sách bạn bè", err);
      }
    })();
  }, []);

  useEffect(() => {
    socket.on("There's an incoming message", handleAddNewNotify);
    return () => {
      socket.off("There's an incoming message", handleAddNewNotify);
    };
  }, []);

  const handleAddNewNotify = (message) => {
    console.log("----nghe message remove memeber", message);
    dispatch(
      addNewMessageInListMessageChatItem({
        ...message,
        isMessageRevoke: false,
        isPinned: false,
      })
    );
  };

  const handleRemoveMember = (phoneDelete) => {
    socket.emit("delete member to group chat", {
      phoneSender: item.phoneLeader,
      chatID: item.chatID,
      phoneDelete: phoneDelete.phone,
      userID: user.userID,
      token: userParsed.accessToken,
    });

    dispatch(
      removeMemberInGroup({
        chatID: item.chatID,
        phoneRemove: phoneDelete.phone,
      })
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack("")}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thành viên</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={() => setShowModalAddFriend(true)}>
            <Ionicons
              name="person-add-outline"
              size={22}
              color="white"
              style={{ marginRight: 15 }}
            />
          </TouchableOpacity>
          <Ionicons name="search-outline" size={22} color="white" />
        </View>
      </View>

      <View style={styles.tabContainer}>
        <Text style={[styles.tab, styles.activeTab]}>Tất cả</Text>
        <Text style={styles.tab}>Đã mời</Text>
      </View>

      <ScrollView style={styles.memberList}>
        <Text style={styles.memberTitle}>
          Thành viên ({item.member.length})
        </Text>
        {item.member.map((member) => (
          <View key={member.userID} style={styles.memberItem}>
            <Image source={{ uri: member.avatar }} style={styles.avatar} />
            <View
              style={{
                flexDirection: "row",
                width: "100%",
                alignItems: "center",
              }}
            >
              {item.phoneLeader == user.phone ? (
                <>
                  <View style={{ width: "50%" }}>
                    <Text style={styles.name}>{member.name}</Text>
                    {item.phoneLeader == member.phone && (
                      <Text style={styles.name}>Trưởng nhóm</Text>
                    )}
                  </View>
                  {item.phoneLeader != member.phone && (
                    <TouchableOpacity
                      style={{
                        width: "120",
                        height: 30,
                        borderRadius: 10,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "white",
                      }}
                      onPress={() => handleRemoveMember(member)}
                    >
                      <Text style={{ textAlign: "center", color: "red" }}>
                        Xoá thành viên
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <View style={{ width: "50%" }}>
                  <Text style={styles.name}>{member.name}</Text>
                  {item.phoneLeader == member.phone && (
                    <Text style={styles.name}>Trưởng nhóm</Text>
                  )}
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
      <ModalAddFriendMember
        visible={showModalAddFriend}
        onClose={() => setShowModalAddFriend(false)}
        listFriend={listFriendUser}
        chat={item}
        token={userParsed.accessToken}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f3f3", position: "relative" },
  header: {
    backgroundColor: "#0099FF",
    flexDirection: "row",
    alignItems: "center",
    paddingTop: Platform.OS == "ios" ? 50 : 15,
    paddingHorizontal: 16,
    paddingBottom: 14,
    justifyContent: "space-between",
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
    textAlign: "left",
    marginLeft: 10,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  tab: {
    padding: 12,
    fontSize: 14,
    color: "#555",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#00AEEF",
    fontWeight: "bold",
    color: "#00AEEF",
  },
  memberList: { padding: 16 },
  memberTitle: {
    fontSize: 14,
    color: "#00AEEF",
    fontWeight: "600",
    marginBottom: 8,
  },
  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
});
