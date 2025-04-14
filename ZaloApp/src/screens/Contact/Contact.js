import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  FlatList,
} from "react-native";
import {
  ContactItem,
  GlobalHeader,
  OfficialItem,
  Suggest,
  StatusBarIOS,
  NotifyAcceptedFriendItem,
} from "../../components";
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeAllFriendAccepted } from "../../redux/slice/NotifyAddFriendReducer";

const Contact = ({ navigation, route }) => {
  const arrAcceptedFriend = useSelector(
    (state) => state.notifySlice.value.arrAcceptedFriend
  );

  useEffect(() => {
    console.log("danh sách bạn bè được chấp nhận: ", arrAcceptedFriend);
  }, [arrAcceptedFriend]);
  const [active, setActive] = useState({
    friend: true,
    group: false,
    other: false,
  });

  // Dữ liệu tạo navbar
  const tabs = [
    { name: "Bạn bè", active: "friend" },
    { name: "Nhóm", active: "group" },
    { name: "OA", active: "other" },
  ];

  // Danh sách dữ liệu tab OA
  const [officials, setOfficial] = useState([
    {
      id: 1,
      name: "Nhà thuốc FPT Long Châu",
      img: require("../../../assets/img/Contact/longchau.png"),
      tick: true,
    },
    {
      id: 2,
      name: "Oishi Vietnam",
      img: require("../../../assets/img/Contact/oishi.png"),
      tick: true,
    },
    {
      id: 3,
      name: "Báo Mới",
      img: require("../../../assets/img/Contact/bao.png"),
      tick: true,
    },
    {
      id: 4,
      name: "CELLPHONES",
      img: require("../../../assets/img/Contact/channels4_profile.jpg"),
      tick: true,
    },
    {
      id: 5,
      name: "Thời Tiết",
      img: require("../../../assets/img/Contact/weather.jpg"),
      tick: true,
    },
    {
      id: 6,
      name: "Zing MP3",
      img: require("../../../assets/img/Contact/zing.png"),
      tick: true,
    },
    {
      id: 7,
      name: "Trung tâm y khoa Diag",
      img: require("../../../assets/img/Contact/diag.jpg"),
      tick: true,
    },
  ]);

  const [activeOnline, setActiveOnline] = useState({
    All: true,
    Online: false,
  });

  const handleActiveNavbarTab = (name) => {
    setActive({
      friend: name === "friend",
      group: name === "group",
      other: name === "other",
    });
  };

  const dispatch = useDispatch();

  // sau 1p xoá thông báo hiển thị tin nhắn kết bạn thành công
  useEffect(() => {
    if (arrAcceptedFriend.length > 0) {
      setTimeout(() => {
        dispatch(removeAllFriendAccepted());
      }, 20000);
    }
  }, [arrAcceptedFriend]);

  return (
    <View style={styles.container}>
      <StatusBarIOS />
      <GlobalHeader route={{ name: "contact" }} navigation={navigation} />
      {/**Navbar */}
      <View style={styles.navbar}>
        {tabs.map((item, index) => (
          <Pressable
            key={index}
            style={{
              width: "30%",
              alignItems: "center",
              height: "100%",
              justifyContent: "center",
              borderBottomColor: active[item.active]
                ? "rgb(0,135,253)"
                : "transparent",
              borderBottomWidth: 2,
            }}
            onPress={() => handleActiveNavbarTab(item.active)}
          >
            <Text
              style={{
                fontSize: 16,
                textAlign: "center",
                color: active[item.active] ? "black" : "#aaa",
              }}
            >
              {item.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView style={{ backgroundColor: "white" }}>
        {active.friend == true && (
          <>
            <View
              style={{ height: 5, width: "100%", backgroundColor: "#f3f3f3" }}
            ></View>
            {/** Hiển thị thông báo chấp nhận kết bạn */}
            {arrAcceptedFriend.length > 0 && (
              <FlatList
                data={arrAcceptedFriend}
                renderItem={({ item }) => (
                  <NotifyAcceptedFriendItem item={item} />
                )}
                keyExtractor={(item, index) => index}
                scrollEnabled={false}
              />
            )}

            <View
              style={{ height: 5, width: "100%", backgroundColor: "#f3f3f3" }}
            ></View>
            {/** Suggestion */}
            <Suggest navigation={navigation} />
            <View
              style={{ height: 5, width: "100%", backgroundColor: "#f3f3f3" }}
            ></View>
            <View style={{ flex: 2 }}>
              <View
                style={{
                  height: 60,
                  backgroundColor: "white",
                  flexDirection: "row",
                  gap: 15,
                  alignItems: "center",
                  borderBottomColor: "#ccc",
                  paddingHorizontal: 15,
                }}
              >
                <Pressable
                  style={[
                    styles.textButton,
                    {
                      backgroundColor: activeOnline["All"]
                        ? "#ebeaef"
                        : "white",
                    },
                  ]}
                  onPress={() =>
                    setActiveOnline({
                      All: true,
                      Online: false,
                    })
                  }
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: activeOnline["All"] ? "black" : "gray",
                    }}
                  >
                    Tất cả 167
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.textButton,
                    {
                      backgroundColor: activeOnline["Online"]
                        ? "#ebeaef"
                        : "white",
                    },
                  ]}
                  onPress={() =>
                    setActiveOnline({
                      All: false,
                      Online: true,
                    })
                  }
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: activeOnline["Online"] ? "black" : "gray",
                    }}
                  >
                    Mới truy cập 21
                  </Text>
                </Pressable>
              </View>

              {/**List Contact */}
              <View style={{ backgroundColor: "white" }}>
                {activeOnline.All == true && (
                  <>
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                  </>
                )}
                {activeOnline.Online == true && (
                  <>
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                    <ContactItem />
                  </>
                )}
              </View>
            </View>
          </>
        )}
        {active.group == true && (
          <View>
            {/** Thay tạm chờ component ChatItem để thay vào */}
            <OfficialItem />
          </View>
        )}
        {active.other == true && (
          <View style={{ flex: 2, backgroundColor: "white" }}>
            <View>
              <OfficialItem
                item={{
                  name: "Tìm thêm Official Account",
                  img: require("../../../assets/img/Contact/wireless.jpg"),
                  tick: false,
                }}
              />
            </View>
            <View
              style={{ height: 5, width: "100%", backgroundColor: "#ccc" }}
            ></View>
            <View style={{ backgroundColor: "white" }}>
              <View
                style={{
                  height: 40,
                  paddingHorizontal: 15,
                  justifyContent: "center",
                  marginBottom: 8,
                }}
              >
                <Text
                  style={{ height: "100%", lineHeight: 40, fontWeight: 700 }}
                >
                  Official Account đang quan tâm
                </Text>
              </View>
              {officials.map((item) => (
                <OfficialItem key={item.name} item={item} />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ccc",
  },
  navbar: {
    height: 45,
    width: "100%",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderBottomColor: "#dfdfdf",
    borderBottomWidth: 1,
    backgroundColor: "white",
  },
  textButton: {
    fontSize: 16,
    height: 40,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#ebeaef",
    padding: 8,
  },
});

export default Contact;
