import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import { GlobalHeader, StatusBarIOS } from "../../components";

const Explore = ({ navigation, route }) => {
  return (
    <>
      <StatusBarIOS />
      <GlobalHeader route={{ name: "explore" }} navigation={navigation} />
      <ScrollView
        contentContainerStyle={style.container}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      >
        {/*  #1 */}
        <View style={style.componentStyle}>
          {/* 1.1 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Video Icon"
                source={require("../../../assets/img/Explore/Zalo_Video_Icon-removebg-preview.png")}
                style={{
                  width: "100%",
                  height: "100%",
                  transform: [{ rotate: "90deg" }],
                }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500" }}>
                Zalo Video
              </Text>
              <Text style={{ color: "#747373" }}>
                Kênh xem có nhiều video mới..
              </Text>
            </View>

            <View style={style.option}>
              <Image
                alt="Image Example 1"
                source={require("../../../assets/img/Explore/Zalo_Video_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%" }}
              />
            </View>
          </TouchableOpacity>

          {/* 1.2 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Game Center Icon"
                source={require("../../../assets/img/Explore/Zalo_Game_Center_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500" }}>
                Game Center
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>
        </View>

        {/* #2 */}
        <View style={[style.componentStyle, { flex: 0.3 }]}>
          {/* 2.1 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Video Icon"
                source={require("../../../assets/img/Explore/Zalo_Tien_Ich_Doi_Song_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500" }}>
                Tiện ích đời sống
              </Text>
              <Text style={{ color: "#747373" }}>
                Nạp điện thoại, Lịch bóng đá, ...
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>

          {/* 2.2 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Video Icon"
                source={require("../../../assets/img/Explore/Zalo_Tien_Ich_Tai_Chinh_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500" }}>
                Tiện ích tài chính
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>

          {/* 2.3 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Video Icon"
                source={require("../../../assets/img/Explore/Zalo_Dich_Vu_Cong_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500" }}>
                Dịch Vụ Công
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>
        </View>

        {/* 3 */}
        <View style={[style.componentStyle, { flex: 0.1 }]}>
          <TouchableOpacity style={[style.componentStyleItem, { flex: 1 }]}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Video Icon"
                source={require("../../../assets/img/Explore/Zalo_Mini_App_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500" }}>Mini App</Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
};

export default Explore;

const style = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    width: "100%",
    backgroundColor: "#f5f5f5",
    rowGap: 15,
  },
  componentStyle: {
    flex: 0.2,
    flexDirection: "column",
    width: "100%",
  },
  componentStyleItem: {
    flex: 0.5,
    flexDirection: "row",
    backgroundColor: "white",
    borderBottomColor: "gray",
    borderBottomWidth: 0.5,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    width: "100%",
  },
  iconBtn: {
    width: "15%",
    height: "100%",
    objectFit: "contain",
  },
  content: {
    width: "65%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "space-evenly",
    alignItems: "flex-start",
    paddingHorizontal: 10,
  },
  option: {
    width: "20%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});
