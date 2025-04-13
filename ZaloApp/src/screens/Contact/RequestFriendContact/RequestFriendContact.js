import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome6";
import Icon2 from "react-native-vector-icons/AntDesign";
import {
  ReceivedFriendItem,
  RequestFriendItem,
  StatusBarIOS,
} from "../../../components";

const RequestFriendContact = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState({
    received: true,
    requested: false,
  });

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
          <>
            <ReceivedFriendItem />
            <ReceivedFriendItem />
          </>
        )}
        {activeTab.requested && (
          <>
            <RequestFriendItem />
            <RequestFriendItem />
          </>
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
