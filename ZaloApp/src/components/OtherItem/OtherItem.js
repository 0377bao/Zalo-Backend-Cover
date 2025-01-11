import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from "react-native";
import AntDesign from "react-native-vector-icons/AntDesign";



const OtherItem = () => {

  const data = [
    {
      id: 1,
      name: "SinhVien_Nganh_SE_",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 2,
      name: "SinhVien_Nganh_SE_2",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 3,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 4,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 5,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 6,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 7,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 8,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 9,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },
    {
      id: 10,
      name: "SinhVien_Nganh_SE_3",
      image: require("../../../assets/img/Profile/Default profile.jpg"),
    },

  ];

  const OtherComponent = ({item}) => {
    return (
      <TouchableOpacity style={style.chatListItem}>
              <View style={style.leftItemContainer}>
                <Image
                  style={{ width: 60, height: 60, borderRadius: 25 }}
                  source={item.image}
                />
              </View>

              <View style={style.rightItemContainer}>
                <View style={style.contentContainer}>
                  <Text>{item.name}</Text>
                </View>

                <View style={style.actionContainer}>
                  <TouchableOpacity
                    style={{
                      width: 60,
                      height: 25,
                      backgroundColor: "#dae9fe",
                      borderRadius: 10,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    onPress={() => alert("Thêm")}
                  >
                    <Text
                      style={{
                        color: "#0260ff",
                        fontWeight: "500",
                        textAlign: "center",
                      }}
                    >
                      Thêm
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => alert("Xoá")}>
                    <AntDesign name="close" size={16} color="gray" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
    );
  };


  return (
    <View style={style.otherContainer}>
      {/* If ChatList added, change container */}
      <View style={style.unFavoriteContainer}>
        <View style={style.unFavoriteArea}>
          <View style={style.imageArea}>
            <Image
              source={require("../../../assets/img/Profile/Default profile.jpg")}
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                objectFit: "contain",
              }}
            />
          </View>

          <Text>Tách riêng các cuộc trò chuyện không ưu tiên</Text>
          <Text style={{ fontSize: 13, textAlign: "center", color: "#737373" }}>
            Thêm các trò chuyện ít quan trọng vào đây để dễ quản lý và tránh bị
            làm phiền
          </Text>
        </View>
      </View>

      <View style={style.implyContainer}>
        <View style={style.implyFluid}>
          <View
            style={{
              width: "100%",
              height: 40,
              justifyContent: "center",
              alignItems: "flex-start",
            }}
          >
            <Text style={{ color: "#0041a8", fontWeight: "500" }}>Gợi ý</Text>
          </View>

          <View style={style.chatListGroup}>
            {/* FlatList Here */}
            {data.map((item) => (
              <OtherComponent key={item.id} item={item} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

export default OtherItem;

const style = StyleSheet.create({
  otherContainer: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: "#dfe3e4",
    gap: 10,
  },
  unFavoriteContainer: {
    width: "100%",
    backgroundColor: "white",
    height: 200,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  unFavoriteArea: {
    width: "90%",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 10,
    height: "100%",
  },
  imageArea: {
    width: "90%",
    height: "50%",
    justifyContent: "center",
    alignItems: "center",
  },
  implyContainer: {
    flex: 1,
    flexDirection: "column",
    width: "100%",
    backgroundColor: "white",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  implyFluid: {
    width: "90%",
  },
  chatListGroup: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-start",
    flexDirection: "column",
    gap: 25
  },
  chatListItem: {
    flex: 0.5,
    flexDirection: "row",
  },
  leftItemContainer: {
    width: "25%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  rightItemContainer: {
    borderBottomColor: "#e9e9e9",
    borderBottomWidth: 0.5,
    flexDirection: "row",
    width: "75%",
    height: "100%",
  },
  contentContainer: {
    width: "60%",
    height: "100%",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingLeft: 5,
  },
  actionContainer: {
    width: "40%",
    height: "100%",
    justifyContent: "space-evenly",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 3,
  },
});
