import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useFocusEffect,
} from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Image,
  StatusBar,
  Platform,
  Pressable,
  ScrollView,
  FlatList,
  Animated,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { FriendItem } from "../../components";
import { launchImageLibraryAsync } from "expo-image-picker";
import { useDebounce } from "../../hooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useFocusEffect } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import axiosConfig from "../../utilities/axios";
import { useSocket } from "../../context/SocketProvider";
import { initChatItem, updateChatList } from "../../redux/slice/ChatReducer";
import { getListChatUser } from "../../configs";

const CreateGroup = ({ navigation, route }) => {
  const socket = useSocket();
  const dispatch = useDispatch();
  const chatList = useSelector((state) => state.chatSlice.chatList);
  // console.log("ChatList from Redux", chatList);
  const [dataRecentlyAPI, setDataRecentlyAPI] = useState([]);
  // console.log("Data recently API", dataRecentlyAPI);
  // console.log("UserID", dataRecentlyAPI.map(chat => chat.userID));

  const [dataRecently, setDataRecently] = useState([]);
  const [dataContact, setDataContact] = useState([]);

  const [accessToken, setAccessToken] = useState("");
  useEffect(() => {
    const getAccessToken = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("userCurrent");
        if (jsonValue != null) {
          const userData = JSON.parse(jsonValue);
          setAccessToken(userData.accessToken);
          console.log("Access Token:", userData.accessToken);
        }
      } catch (e) {
        console.error("Error reading access token from AsyncStorage", e);
      }
    };
    getAccessToken();
  }, []);

  const user = useSelector((state) => state.userSlice.value);
  // console.log("User: ", user);
  // console.log("User phone: ", user.phone);

  // Get all friend
  useEffect(() => {
    const fetchAllFriends = async () => {
      try {
        const res = await axiosConfig(accessToken).get(
          `/chat-service/api/chat/get-group-chat/${user.phone}`
        );
        if (res.data.status === "OK") {
          const rawMembers = res.data.listChat.flatMap((item) => item.member);

          // Dùng Map để loại trùng theo userID (id)
          const uniqueMap = new Map();
          rawMembers.forEach((member) => {
            if (member.userID === user.id || member.phone === user.phone) {
              return;
            }
            const key = `${member.userID}-${member.phone}`;
            if (!uniqueMap.has(key)) {
              uniqueMap.set(key, {
                id: member.userID,
                name: member.name,
                avatar: { uri: member.avatar },
                image: member.avatar,
                phone: member.phone,
                beLongToTab: "GẦN ĐÂY",
                isChecked: false,
                hiddenFilter: false,
                timeActivated: "2 phút trước", // hoặc member.lastSeen nếu có
              });
            }
          });

          const allMembers = Array.from(uniqueMap.values());

          setDataRecentlyAPI(allMembers);
          setDataRecently(allMembers);
          setDataContact(
            allMembers.map((item) => ({
              ...item,
              beLongToTab: "DANH BẠ",
            }))
          );
        }
      } catch (err) {
        console.log("Failed to fetch user info", err);
      }
    };

    fetchAllFriends();
  }, [accessToken]);

  const dataContactAPI = [
    {
      id: "10",
      name: "Quyn",
      avatar:
        "https://d1hjkbq40fs2x4.cloudfront.net/2017-08-21/files/landscape-photography_1645.jpg",
      timeActivated: "2 phút trước",
    },
    {
      id: "11",
      name: "Quyn",
      avatar:
        "https://d1hjkbq40fs2x4.cloudfront.net/2017-08-21/files/landscape-photography_1645.jpg",
      timeActivated: "2 phút trước",
    },
    {
      id: "12",
      name: "Quyn",
      avatar:
        "https://d1hjkbq40fs2x4.cloudfront.net/2017-08-21/files/landscape-photography_1645.jpg",
      timeActivated: "2 phút trước",
    },
  ];

  // state lưu trữ api để render
  // const [dataRecently, setDataRecently] = useState(() =>
  //   dataRecentlyAPI.map((item) => ({
  //     ...item,
  //     hiddenFilter: false,
  //     isChecked: false,
  //     beLongToTab: "GẦN ĐÂY",
  //   }))
  // );
  // const [dataContact, setDataContact] = useState(() =>
  //   dataRecentlyAPI.map((item) => ({
  //     ...item,
  //     hiddenFilter: false,
  //     isChecked: false,
  //     beLongToTab: "DANH BẠ",
  //   }))
  // );

  const [inputSearchPhone, setInputSearchPhone] = useState("");

  const [tabs, setTabs] = useState([
    {
      name: "GẦN ĐÂY",
      statusActive: true,
    },
    {
      name: "DANH BẠ",
      statusActive: false,
    },
  ]);

  const [isShowModal, setIsShowModal] = useState(false);
  const [arrFriendBeChooseToRender, setArrFriendBeChooseToRender] = useState(
    []
  );
  const [groupName, setGroupName] = useState("");
  const [avatarGroup, setAvatarGroup] = useState("");
  const [onSearch, setOnSearch] = useState(false);
  const [offsetY, setOffsetY] = useState(0);
  const [showHeaderScroll, setShowHeaderScroll] = useState(false);
  const scrollRef = useRef();
  const [enableScroll, setEnableScroll] = useState(true);
  const [lastOffsetY, setLastOffsetY] = useState(0);
  const debounceValueForOffset = useDebounce(offsetY, 50);
  const [loading, setLoading] = useState(false);

  const positionChangeHeader = 82;
  // create animation scroll
  useEffect(() => {
    if (debounceValueForOffset >= positionChangeHeader) {
      setShowHeaderScroll(true);
    } else {
      setShowHeaderScroll(false);
    }
  }, [debounceValueForOffset]);

  // handle activated tab
  const handleActivateTab = (name) => {
    setTabs((prev) =>
      prev.map((tab) => ({
        ...tab,
        statusActive: tab.name === name,
      }))
    );
  };

  // effect for transfer tab
  useEffect(() => {
    if (tabs[0].statusActive == true) {
      renderListFriendBeChooseAfterFilter(dataRecentlyAPI);
    } else {
      renderListFriendBeChooseAfterFilter(dataContactAPI);
    }
  }, [tabs]);

  // ẩn, hiện modal khi danh sách friend để tạo group thay đổi
  useEffect(() => {
    if (arrFriendBeChooseToRender.length > 0) {
      setIsShowModal(true);
    } else {
      closeModal();
    }
  }, [arrFriendBeChooseToRender]);

  // handle choose multiple friend for create group
  const handleChooseMultipleFriend = useCallback((flagCheck, friend) => {
    console.log("📥 Friend chọn:", friend);
    if (flagCheck) {
      setArrFriendBeChooseToRender((prev) => [
        ...prev,
        {
          id: friend.id,
          name: friend.name,
          image: friend.image,
          phone: friend.phone,
          beLongToTab: friend.beLongToTab,
        },
      ]);
    } else {
      setArrFriendBeChooseToRender((prev) =>
        prev.filter((item) => item.id !== friend.id)
      );
    }
  }, []);

  // create animation for modal that's use view friend for create group
  const translateY = useRef(new Animated.Value(200)).current; // Initial value is 200px

  useEffect(() => {
    if (isShowModal) {
      Animated.timing(translateY, {
        toValue: 0, // move to start
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [isShowModal]);

  const closeModal = () => {
    Animated.timing(translateY, {
      toValue: 200, // push down
      duration: 500,
      useNativeDriver: true,
    }).start(() => setIsShowModal(false));
  };

  // dùng cho handle search in input
  useEffect(() => {
    const regex = new RegExp(inputSearchPhone, "gi");
    if (tabs[0].statusActive === true) {
      if (inputSearchPhone != "") {
        let resultFilter = dataRecently.filter((user) =>
          user.name.match(regex)
        );
        setDataRecently((prev) => {
          return prev.map((item) =>
            !resultFilter.includes(item)
              ? { ...item, hiddenFilter: true }
              : { ...item, hiddenFilter: false }
          );
        });
        setOnSearch(true);
      } else {
        const updateDataRecentlyAPI = dataRecentlyAPI.map((item) => ({
          ...item,
          isChecked: false,
          beLongToTab: "GẦN ĐÂY",
        }));
        renderListFriendBeChooseAfterFilter(updateDataRecentlyAPI);
        setOnSearch(false);
      }
    } else {
      if (inputSearchPhone != "") {
        let resultFilter = dataContact.filter((user) => regex.test(user.name));
        setDataContact((prev) => {
          return prev.map((item) =>
            !resultFilter.includes(item)
              ? { ...item, hiddenFilter: true }
              : item
          );
        });
        setOnSearch(true);
      } else {
        const updateDataContactAPI = dataContactAPI.map((item) => ({
          ...item,
          isChecked: false,
          beLongToTab: "DANH BẠ",
        }));
        renderListFriendBeChooseAfterFilter(updateDataContactAPI);
        setOnSearch(false);
      }
    }
  }, [inputSearchPhone]);

  // render list friend be choose after filter
  const renderListFriendBeChooseAfterFilter = (data) => {
    const idFriendBeChooses = arrFriendBeChooseToRender.map((friendItem) => ({
      id: friendItem.id,
      beLongToTab: friendItem.beLongToTab,
    }));

    const dataUpdate = data.map((dataItem) => {
      const resultCompare = idFriendBeChooses.some(
        ({ id, beLongToTab }) =>
          id == dataItem.id && beLongToTab == dataItem.beLongToTab
      );
      return resultCompare == true
        ? {
            ...dataItem,
            isChecked: true,
          }
        : { ...dataItem, isChecked: false };
    });
    if (tabs[0].statusActive == true) {
      setDataRecently([...dataUpdate]);
    } else {
      setDataContact([...dataUpdate]);
    }
  };

  // handle button accept create group
  const handleAcceptButtonCreateGroup = () => {
    // const inputInfoGroup = {
    //   nameGroup: groupName,
    //   friends: [...arrFriendBeChooseToRender],
    //   avatar: avatarGroup,
    // };
    // navigation.navigate("", { inputInfoGroup }); // chuyển trang tới screen chat
    const phoneLeader = user.phone;
    const memberPhones = arrFriendBeChooseToRender.map(
      (friend) => friend.phone
    ); // đảm bảo friend có thuộc tính phone

    const fullMemberList = Array.from(new Set([...memberPhones, phoneLeader]));

    if (fullMemberList.includes(undefined) || fullMemberList.includes("")) {
      Alert.alert("Lỗi", "Có thành viên không có số điện thoại.");
      return;
    }

    if (memberPhones.length <= 1) {
      Alert.alert(
        "Thông báo",
        "Vui lòng chọn ít nhất hai người bạn để tạo nhóm."
      );
      return;
    }

    socket.emit("create group", {
      member: fullMemberList,
      phoneLeader: phoneLeader,
    });
  };

  useEffect(() => {
    const handleCreateGroupFailed = (data) => {
      Alert.alert("Thất bại", data.message);
    }

    socket.on("create group fail", handleCreateGroupFailed);

    const handleListenCreateGroup = async ({ chat }) => {
      setLoading(true);
      socket.emit("register", user.userID);
      console.log("🎉 Nhóm đã tạo:", chat);
      dispatch(initChatItem({ ...chat, listMessage: [] }));
      await getListChatUser(user.phone, dispatch);
      setLoading(false);
      navigation.navigate("Chat");
    }

    socket.on(`you have joined the group`, handleListenCreateGroup);
    return () => {
      socket.off("you have joined the group", handleListenCreateGroup)
      socket.off("create group fail", handleCreateGroupFailed);
    }
  }, []);

  // handle choose avatar group
  const handleChooseAvatarGroup = async () => {
    let imageChoose = await launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!imageChoose.canceled) {
      setAvatarGroup(imageChoose.assets[0].uri);
    }
  };

  // handle close screen
  const handleGoBack = () => {
    if (arrFriendBeChooseToRender.length > 0) {
      Alert.alert("", "Chưa tạo nhóm xong. Thoát khỏi trang này?", [
        {
          text: "Ở lại",
          style: "cancel",
        },
        { text: "Thoát", onPress: () => navigation.goBack("") },
      ]);
    } else {
      navigation.goBack("");
    }
  };

  return (
    <>
      <View style={styles.container}>
        {Platform.OS == "ios" ? (
          <View
            style={{ width: "100%", height: 40, backgroundColor: "#f7f7f7" }}
          />
        ) : (
          <></>
        )}
        {/** header */}
        <Pressable
          style={styles.header}
          onPress={() => {
            if (showHeaderScroll)
              scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        >
          {showHeaderScroll == false ? (
            <>
              <Pressable
                style={{
                  width: 30,
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#f7f7f7",
                }}
                onPress={() => handleGoBack()}
              >
                <FontAwesome6Icon name="xmark" size={22} />
              </Pressable>
              <View style={styles.textContainer}>
                <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                  Nhóm mới
                </Text>
                <Text style={{ fontSize: 15, color: "#858585", marginTop: 5 }}>
                  Đã chọn: {arrFriendBeChooseToRender.length}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Pressable
                style={{
                  width: 30,
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#f7f7f7",
                }}
                onPress={() => handleGoBack()}
              >
                <FontAwesome6Icon name="xmark" size={22} />
              </Pressable>
              <View style={styles.textContainer}>
                <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                  Nhóm chưa đặt tên
                </Text>
                <Text style={{ fontSize: 15, color: "#858585", marginTop: 5 }}>
                  Bấm để đặt tên nhóm
                </Text>
              </View>
            </>
          )}
        </Pressable>
        <View
          style={{ height: 1, backgroundColor: "#dedede", width: "100%" }}
        />

        <ScrollView
          style={{ flex: 1, position: "relative" }}
          onScroll={(event) => {
            setOffsetY(event.nativeEvent.contentOffset.y);
          }}
          ref={scrollRef}
          scrollEventThrottle={16}
          scrollEnabled={enableScroll}
        >
          <View
            style={{
              position: showHeaderScroll == true ? "absolute" : "relative",
              backgroundColor: "white",
              width: "100%",
              zIndex: 1,
              top: showHeaderScroll == true ? 0 : 0,
            }}
          >
            {/** create title */}
            <View style={styles.containerTitleGroup}>
              <Pressable
                style={styles.circleCamera}
                onPress={() => handleChooseAvatarGroup()}
              >
                {avatarGroup == "" ? (
                  <FontAwesome6Icon name="camera" size={30} color={"#8a8a8a"} />
                ) : (
                  <Image
                    source={{
                      uri: `${avatarGroup}`,
                    }}
                    style={{ width: "100%", height: "100%", borderRadius: 40 }}
                  />
                )}
              </Pressable>
              <View style={styles.inputInContainerGroup}>
                <TextInput
                  placeholder="Đặt tên nhóm"
                  placeholderTextColor={"#817f8c"}
                  style={{
                    height: "80%",
                    width: "100%",
                    backgroundColor: "white",
                    fontSize: 19,
                  }}
                  value={groupName}
                  onChangeText={(text) => setGroupName(text)}
                />
              </View>
            </View>

            {/** search friend */}
            <View style={styles.searchFriend}>
              <FontAwesome6Icon
                name="magnifying-glass"
                size={20}
                color={"#858489"}
              />
              <TextInput
                placeholder="Tìm tên hoặc số điện thoại"
                placeholderTextColor={"#8c8b90"}
                style={{
                  height: "100%",
                  fontSize: 18,
                  width: "80%",
                  paddingLeft: 8,
                }}
                value={inputSearchPhone}
                onChangeText={(text) => setInputSearchPhone(text)}
              />
              <View
                style={{
                  width: "10%",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {!onSearch && (
                  <View
                    style={{
                      height: 20,
                      width: 35,
                      borderWidth: 1,
                      borderColor: "#808080",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 5,
                    }}
                  >
                    <Text
                      style={{
                        textAlign: "center",
                        fontSize: 13,
                        color: "#858489",
                        fontWeight: "bold",
                      }}
                    >
                      123
                    </Text>
                  </View>
                )}
                {onSearch && (
                  <Pressable
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    onPress={() => {
                      setInputSearchPhone("");
                      setOnSearch(false);
                      renderListFriendBeChooseAfterFilter(dataRecentlyAPI);
                    }}
                  >
                    <FontAwesome6Icon
                      name="circle-xmark"
                      size={15}
                      style={{ textAlign: "center" }}
                    />
                  </Pressable>
                )}
              </View>
            </View>

            {/** Tab Contact Or Friend */}
            <View style={styles.tabs}>
              {tabs.map((tab, index) => {
                return (
                  <Pressable
                    key={index}
                    style={[
                      styles.tabItem,
                      {
                        borderBottomColor:
                          tab.statusActive == true ? "#2070ed" : "transparent",
                      },
                    ]}
                    onPress={() => handleActivateTab(tab.name)}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        textAlign: "center",
                        color: tab.statusActive == true ? "black" : "#708a9b",
                      }}
                    >
                      {tab.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View
              style={{ width: "100%", height: 1, backgroundColor: "#fbfbfb" }}
            />
          </View>

          {/** Content of tab */}

          <ScrollView
            style={{ width: "100%" }}
            contentContainerStyle={{ flexGrow: 1 }}
            scrollEventThrottle={16}
            scrollEnabled={false}
          >
            {showHeaderScroll && (
              <View
                style={{ width: "100%", height: 190, backgroundColor: "white" }}
              />
            )}
            {tabs[0].statusActive == true && (
              <View style={{ flex: 1, paddingHorizontal: 15, marginTop: 15 }}>
                {dataRecently.map((item) => (
                  <FriendItem
                    key={`${item.id}-${item.phone}`}
                    id={item.id}
                    name={item.name}
                    image={item.avatar?.uri || item.image} // đảm bảo có ảnh
                    phone={item.phone}
                    isCheckedStatus={arrFriendBeChooseToRender.some(
                      (chosenFriend) => chosenFriend.id === item.id
                    )}
                    hiddenFilter={item.hiddenFilter}
                    beLongToTab={item.beLongToTab}
                    timeActivated={item.timeActivated}
                    onPressCheckBox={handleChooseMultipleFriend}
                  />
                ))}
                <View style={{ width: "100%", height: 100 }} />
              </View>
            )}
            {tabs[1].statusActive == true && (
              <View style={{ flex: 1, paddingHorizontal: 15, marginTop: 15 }}>
                {dataContact.map((item) => (
                  <FriendItem
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    avatar={item.avatar}
                    isCheckedStatus={arrFriendBeChooseToRender.find(
                      (find) => find.id == item.id
                    )}
                    hiddenFilter={item.hiddenFilter}
                    beLongToTab={item.beLongToTab}
                    timeActivated={item.timeActivated}
                    onPressCheckBox={handleChooseMultipleFriend}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </ScrollView>

        <StatusBar style="auto" />
        {/** Model view all friend you want to add group */}

        <View style={{ position: "absolute", bottom: 0 }}>
          <Animated.View
            style={{
              width: "100%",
              height: "100%",
              borderTopColor: "#e7e7e7",
              borderTopWidth: 1,
              flexDirection: "row",
              justifyContent: "space-between",
              height: Platform.OS == "ios" ? 120 : 110,
              backgroundColor: "white",
              paddingHorizontal: 15,
              paddingTop: 10,

              shadowColor: "black",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,

              // Android Shadow
              elevation: 5,
              transform: [{ translateY }],
            }}
          >
            <View style={{ width: "80%", height: "100%" }}>
              <FlatList
                data={arrFriendBeChooseToRender}
                renderItem={({ item }) => {
                  return (
                    <View
                      style={{
                        position: "relative",
                        width: 60,
                        height: 60,
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "row",
                      }}
                    >
                      <View style={{ width: 48, height: 48 }}>
                        <Image
                          source={{
                            uri: `${item.image}`,
                          }}
                          style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: 30,
                          }}
                        />
                      </View>
                      <Pressable
                        style={{
                          position: "absolute",
                          top: 9,
                          right: 2,
                          backgroundColor: "white",
                          borderRadius: 30,
                        }}
                        onPress={() => {
                          setArrFriendBeChooseToRender((prev) => {
                            const newList = prev.filter(
                              (friendItem) => friendItem.id !== item.id
                            );
                            return newList;
                          });
                        }}
                      >
                        <FontAwesome6Icon
                          name="circle-xmark"
                          size={17}
                          color={"#70899d"}
                        />
                      </Pressable>
                    </View>
                  );
                }}
                keyExtractor={(item) => item.id}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
              />
            </View>
            <Pressable
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: "#1068fe",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                marginTop: 7,
              }}
              onPress={() => handleAcceptButtonCreateGroup()}
            >
              <MaterialIcons
                name="send"
                size={28}
                color={"white"}
                style={{ textAlign: "center" }}
              />
            </Pressable>
          </Animated.View>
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
    backgroundColor: "white",
    position: "relative",
  },
  header: {
    flexDirection: "row",
    height: 60,
    paddingHorizontal: 10,
    alignItems: "center",
    backgroundColor: "#f7f7f7",
  },
  textContainer: {
    height: "100%",
    marginLeft: 15,
    justifyContent: "center",
  },
  containerTitleGroup: {
    height: 90,
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  circleCamera: {
    width: 65,
    height: 65,
    backgroundColor: "#ecf0ef",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 40,
  },
  inputInContainerGroup: {
    width: "75%",
    backgroundColor: "white",
    height: "100%",
    justifyContent: "center",
  },
  searchFriend: {
    width: "90%",
    paddingHorizontal: 4,
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    backgroundColor: "#fafafa",
    alignSelf: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
    height: 50,
    marginTop: 8,
  },
  tabItem: {
    height: "100%",
    width: "40%",
    justifyContent: "center",
    borderBottomWidth: 2,
  },
});

export default CreateGroup;
