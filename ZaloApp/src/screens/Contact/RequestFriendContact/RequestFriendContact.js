import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Pressable,
  ScrollView,
  FlatList,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome6";
import Icon2 from "react-native-vector-icons/AntDesign";
import {
  ReceivedFriendItem,
  RequestFriendItem,
  StatusBarIOS,
} from "../../../components";
import { useSelector, useDispatch } from "react-redux";
import axiosConfig from "../../../utilities/axios";
import {
  getListReceive,
  getListRequest,
  removeRequest,
} from "../../../redux/slice/FriendReducer";

const RequestFriendContact = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState({
    received: true,
    requested: false,
  });

  const listRequestFriend = useSelector(
    (state) => state.friendSlice.value.requestList
  );

  const listReceiveFriend = useSelector(
    (state) => state.friendSlice.value.receiveList
  );

  console.log("list request friend: ", listRequestFriend);
  console.log("list receive friend: ", listReceiveFriend);

  const userRedux = useSelector((state) => state.userSlice.value);

  const dispatch = useDispatch();

  const [tabs, setTabs] = useState([
    { name: "Đã nhận", active: "received", amount: 0 },
    { name: "Đã gửi", active: "requested", amount: 0 },
  ]);

  const handleActiveNavbarTab = (name) => {
    setActiveTab({
      received: name === "received",
      requested: name === "requested",
    });
  };

  // lấy danh sách list request friend
  useEffect(() => {
    (async () => {
      try {
        const res = await axiosConfig().get(
          `/user-service/api/friend/getAllRequest/${userRedux.userID}`
        );
        const res_send = await axiosConfig().get(
          `user-service/api/friend/getAllRequestSent/${userRedux.userID}`
        );
        console.log(res.data.listRequest);
        if (res.data.status == "OK") {
          dispatch(getListReceive(res.data.listRequest));
        }
        if (res_send.data.status == "OK") {
          dispatch(getListRequest(res_send.data.listRequest));
        }
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      {Platform.OS == "ios" ? (
        <View style={{ width: "100%", height: 40, backgroundColor: "white" }} />
      ) : (
        <></>
      )}
      {/** Header */}
      <View style={styles.headerStyle}>
        <TouchableOpacity
          style={{
            width: "10%",
            alignItems: "center",
            padding: 5,
          }}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-left" size={20} />
        </TouchableOpacity>
        <View
          style={{
            height: "100%",
            alignItems: "flex-start",
            justifyContent: "center",
            width: "80%",
            paddingHorizontal: 20,
          }}
        >
          <Text style={{ fontSize: 18, color: "black" }}>Lời mời kết bạn</Text>
        </View>
        <TouchableOpacity
          style={{
            width: "10%",
            alignItems: "center",

            padding: 5,
          }}
        >
          <Icon2 name="setting" size={20} />
        </TouchableOpacity>
      </View>

      {/** Navbar */}
      <View style={styles.navbarStyle}>
        {tabs.map((item) => (
          <Pressable
            key={item.name}
            style={{
              width: "40%",
              height: "100%",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              borderBottomColor: activeTab[item.active]
                ? "rgb(0,135,253)"
                : "transparent",
              borderBottomWidth: 2,
            }}
            onPress={() => handleActiveNavbarTab(item.active)}
          >
            <Text
              style={{
                fontSize: 17,
                color: activeTab[item.active] ? "black" : "#aaa",
                textAlign: "center",
              }}
            >
              {item.name}
            </Text>
            {item.amount > 0 && (
              <Text
                style={{
                  fontSize: 17,
                  color: activeTab[item.active] ? "black" : "#aaa",
                  textAlign: "center",
                }}
              >
                {item.amount}
              </Text>
            )}
          </Pressable>
        ))}
      </View>

      {/**List request friend */}
      <ScrollView>
        {activeTab.received && (
          <View>
            {activeTab.received && listReceiveFriend.length > 0 ? (
              <FlatList
                data={listReceiveFriend}
                renderItem={({ item }) => <ReceivedFriendItem item={item} />}
                keyExtractor={(item, index) => index}
                scrollEnabled={false}
              />
            ) : (
              <View style={{ width: "100%", marginTop: 40 }}>
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 18,
                    fontWeight: "500",
                  }}
                >
                  Không có lời mời kết bạn nào!
                </Text>
              </View>
            )}
          </View>
        )}
        {activeTab.requested && (
          <View>
            {activeTab.requested && listRequestFriend.length > 0 ? (
              <FlatList
                data={listRequestFriend}
                renderItem={({ item }) => <RequestFriendItem item={item} />}
                keyExtractor={(item, index) => index}
                scrollEnabled={false}
              />
            ) : (
              <View style={{ width: "100%", marginTop: 40 }}>
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 18,
                    fontWeight: "500",
                  }}
                >
                  Không có yêu cầu kết bạn nào!
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  headerStyle: {
    width: "100%",
    height: 50,
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
  },
  navbarStyle: {
    width: "100%",
    height: 45,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#dfdfdf",
  },
});

export default RequestFriendContact;
