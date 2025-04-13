import React, {useState, useRef, useEffect} from "react";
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosConfig from "../../utilities/axios";
import { useDispatch, useSelector } from "react-redux";
import { getUser } from "../../redux/slice/UserReducer";

const Profile = ({ navigation, route }) => {


  const user = useSelector((state) => state.userSlice.value);
  const dispatch = useDispatch();
  const [currentUser, setCurrentUser] = useState(user);

  // useEffect(() => {
  //   // khi web thay doi profile thi se cap nhat lai
  //   (async () => {
  //     try {
  //       const userInfo = await axiosConfig().get(
  //         `/user-service/api/user/getDetailUser/${user.userID}`
  //       );
  //       if(userInfo.data.status === "OK") {
  //         // dùng redux lưu thông tin user
  //         setCurrentUser(userInfo.data.data);
  //       }
  //   }
  //   catch (error) {
  //     // console.log("Error fetching user info: ", error);
  //   }
  //   })();
  // });

  // useEffect(() => {
  //   dispatch(getUser(currentUser));
  // }, [currentUser])


  return (
    <>
      <StatusBarIOS />
      <GlobalHeader route={{ name: "profile"}} navigation={navigation} />
      <ScrollView
        contentContainerStyle={style.container}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      >
        {/*  #1 */}
        <View style={[style.componentStyle, { flex: 0.1 }]}>
          {/* 1.1 */}
          <TouchableOpacity style={[style.componentStyleItem, { flex: 1 }]}
          onPress={() => navigation.navigate("UserProfile")}>
            <View
              style={[
                style.iconBtn,
                {
                  justifyContent: "center",
                  alignItems: "center",
                  width: "20%",
                },
              ]}
            >
              <Image
                alt="Default Profile"
                source={
                  user.avatar ? { uri: user.avatar } :
                  require("../../../assets/img/Profile/Default profile.jpg")}
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 50,
                }}
              />
            </View>

            <View style={[style.content, { width: "60%" }]}>
              {/* Name Data Here */}
              <Text style={{ fontSize: 16, color: "black" }}>
                {user.name}
              </Text>
              <Text style={{ color: "#747373", fontSize: 13 }}>Xem trang cá nhân</Text>
            </View>

            <TouchableOpacity
              style={style.option}
              onPress={() => navigation.navigate("ChangeAccount")}
            >
              <FontAwesome6 name="user-plus" size={18} color="#397fef" />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>

        {/* #2 */}
        <View style={[style.componentStyle, { flex: 0.38 }]}>
          {/* 2.1 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Style Icon"
                source={require("../../../assets/img//Profile/Zalo_Style_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16 }}>
                zStyle - Nổi bật trên Zalo
              </Text>
              <Text style={{ color: "#747373", fontSize: 13 }}>
                Hình nền và nhạc cho cuộc gọi Zalo
              </Text>
            </View>

            <View style={style.option}>{/* None */}</View>
          </TouchableOpacity>

          {/* 2.2 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Vi QR Icon"
                source={require("../../../assets/img/Profile/Zalo_Vi_QR_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16 }}>Ví QR</Text>
              <Text style={{ color: "#747373", fontSize: 13 }}>
                Lưu trữ và xuất trình các mã QR quan trọng
              </Text>
            </View>

            <View style={style.option}>{/* Nothing here */}</View>
          </TouchableOpacity>

          {/* 2.3 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Cloud Icon"
                source={require("../../../assets/img/Profile/Zalo_Cloud_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16 }}>zCloud</Text>
              <Text style={{ color: "#747373", fontSize: 12 }}>
                Không gian lưu trữ dữ liệu trên đám mây
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>

          {/* 2.4 */}
          <TouchableOpacity style={style.componentStyleItem}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Cloud Cua Toi Icon"
                source={require("../../../assets/img/Profile/Zalo_Cloud_Cua_Toi_Icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16 }}>
                Cloud của tôi
              </Text>
              <Text style={{ color: "#747373", fontSize: 12 }}>
                Lưu trữ các tin nhắn quan trọng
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
                alt="Zalo Du Lieu Tren May Icon"
                source={require("../../../assets/img/Profile/Zalo_Du_Lieu_Tren_May_Icon-removebg-preview (1).png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16 }}>
                Dữ liệu trên máy
              </Text>
              <Text style={{ color: "#747373", fontSize: 12 }}>
                Quản lý dữ liệu trên thiết bị
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>
        </View>

        {/* 4 */}
        <View style={[style.componentStyle, { flex: 0.2 }]}>
          {/* 4.1 */}
          <TouchableOpacity style={[style.componentStyleItem, { flex: 1 }]}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo TKVaBaoMat Icon"
                source={require("../../../assets/img//Profile/Zalo_TKVaBaoMat_icon-removebg-preview.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16}}>
                Tài khoản và bảo mật
              </Text>
            </View>

            <View style={style.option}>
              <FontAwesome6 name="angle-right" size={20} color="#747373" />
            </View>
          </TouchableOpacity>

          {/* 4.2 */}
          <TouchableOpacity style={[style.componentStyleItem, { flex: 1 }]}>
            <View style={style.iconBtn}>
              <Image
                alt="Zalo Quyen Rieng Tu Icon"
                source={require("../../../assets/img/Profile/Zalo_Quyen_Rieng_Tu_Icon-removebg-preview (1).png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </View>

            <View style={style.content}>
              <Text style={{ fontSize: 16 }}>
                Quyền riêng tư
              </Text>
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

export default Profile;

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
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    width: "100%",
    paddingHorizontal: 10,
  },
  iconBtn: {
    width: "15%",
    height: "100%",
    objectFit: "contain",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    width: "75%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "space-evenly",
    alignItems: "flex-start",
    paddingVertical: 7
  },
  option: {
    width: "10%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingRight: 5,
  },
});
