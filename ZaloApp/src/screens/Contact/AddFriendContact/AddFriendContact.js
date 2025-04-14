import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
} from "react-native";
import { StatusBarIOS } from "../../../components";
import Icon from "react-native-vector-icons/FontAwesome6";
import { LinearGradient } from "expo-linear-gradient";
import SuggestItem from "../../../components/Suggest/SuggestItem/SuggestItem";
import axiosConfig from "../../../utilities/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AddFriendContact = ({ navigation }) => {
  const [inputNumber, setInputNumber] = useState("");
  const [phoneUserCurrent, setPhoneUserCurrent] = useState("");
  const dataSuggest = [
    {
      id: "1",
      name: "Quét mã QR",
      icon: "qrcode",
    },
    {
      id: "2",
      name: "Danh bạ máy",
      icon: "address-book",
    },
    {
      id: "3",
      name: "Bạn bè có thể quen",
      icon: "users-line",
    },
  ];

  // lấy số điện thoại user hiện tại
  useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem("userCurrent");
        const user = JSON.parse(userJson);
        setPhoneUserCurrent(user.phone);
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  // xử lý chuyển đến trang profile user friend
  const handleFindPhoneNumber = async () => {
    const regexPhone = /^(09|03|07|08|05)\d{8}$/;
    if (regexPhone.test(inputNumber) && phoneUserCurrent != inputNumber) {
      try {
        const res = await axiosConfig().get(
          `user-service/api/user/getDetailUserByPhone/${inputNumber}`
        );
        console.log(res.data);
        if (res.data.status == "OK") {
          navigation.navigate("BaseProfile", { item: res.data.data });
        }
      } catch (err) {
        Alert.alert("Thông báo", "Số điện thoại không tồn tại");
        return;
      }
    } else {
      Alert.alert(
        "Thông báo",
        "Định dạng số điện thoại không hợp lệ\n (Số điện thoại phải bắt đầu bằng 09,03,07,08,05 và độ dài tối đa 10 chữ số) và số điện thoại không được trùng với người dùng đang đăng nhập hiện tại"
      );
      return;
    }
  };

  return (
    <View style={styles.container}>
      {Platform.OS == "ios" ? (
        <View style={{ width: "100%", height: 40, backgroundColor: "white" }} />
      ) : (
        <></>
      )}
      {/* <StatusBarIOS /> */}
      {/** Header */}
      <View style={styles.headerStyle}>
        <TouchableOpacity
          style={{
            width: "10%",
            alignItems: "flex-start",
            padding: 5,
          }}
          onPress={() => navigation.goBack("")}
        >
          <Icon name="chevron-left" size={20} />
        </TouchableOpacity>
        <View
          style={{
            height: "100%",
            alignItems: "flex-start",
            justifyContent: "center",
            width: "80%",
            paddingHorizontal: 10,
          }}
        >
          <Text style={{ fontSize: 18, color: "black" }}>Thêm bạn</Text>
        </View>
      </View>
      {/** QR */}
      <View
        style={{
          flex: 1.5,
          width: "100%",
          backgroundColor: "#f7f7f7",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LinearGradient
          style={{
            width: "60%",
            height: "80%",
            backgroundColor: "#",
            borderRadius: 20,
            alignItems: "center",
          }}
          colors={["#334a6a", "#446183"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
        >
          <View
            style={{
              height: 30,
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
            }}
          >
            <Text style={{ fontSize: 18, color: "#f6f6f6" }}>Mạnh Hiếu</Text>
          </View>
          {/** picture qr */}
          <View
            style={{
              width: 150,
              height: 150,
              backgroundColor: "yellow",
              marginVertical: 10,
              borderRadius: 10,
            }}
          >
            <Image
              source={{
                uri: "https://shoponlinegiagoc.com/wp-content/uploads/2020/02/z1743525693206_39fa0fa9507f7487542ee901721c7227.jpg",
              }}
              style={{ width: "100%", height: "100%", borderRadius: 10 }}
            />
          </View>
          <View style={{ paddingHorizontal: 15 }}>
            <Text style={{ textAlign: "center", color: "#c0cce2" }}>
              Quét mã để thêm bạn Zalo với tôi
            </Text>
          </View>
        </LinearGradient>
      </View>

      <View style={{ flex: 2, width: "100%" }}>
        <View
          style={{
            backgroundColor: "white",
            width: "100%",
            justifyContent: "center",
            alignItems: "center",
            height: 60,
            flexDirection: "row",
            gap: 15,
          }}
        >
          <View
            style={{
              width: "75%",
              flexDirection: "row",
              alignItems: "center",
              borderWidth: 1,
              borderRadius: 10,
              height: 45,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: "#f7f7f7",
                height: "100%",
                borderTopLeftRadius: 10,
                borderBottomLeftRadius: 10,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 8,
              }}
            >
              <Text style={{ fontSize: 15 }}>
                +84 <Icon name="chevron-down" size={15} />
              </Text>
            </TouchableOpacity>
            <View
              style={{
                height: "100%",
                backgroundColor: "white",
                width: "75%",
                overflow: "hidden",
              }}
            >
              <TextInput
                placeholder="Nhập số điện thoại"
                style={{
                  height: "100%",
                  marginLeft: 5,
                  fontSize: 15,
                  width: "100%",
                  overflow: "hidden",
                  borderTopRightRadius: 10,
                  borderBottomRightRadius: 10,
                }}
                keyboardType="numeric"
                onChangeText={(text) => setInputNumber(text)}
              />
            </View>
          </View>
          <TouchableOpacity
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: inputNumber.length > 0 ? "#1068fe" : "#d1d6da",
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={() => handleFindPhoneNumber()}
          >
            <Icon
              name="arrow-right"
              size={20}
              color={inputNumber.length > 0 ? "white" : "#a6abaf"}
            />
          </TouchableOpacity>
        </View>

        {/** Suggest */}
        <View style={{ width: "100%", backgroundColor: "white" }}>
          {dataSuggest.map((item) => (
            <SuggestItem key={item.id} item={item} />
          ))}
        </View>
        <View style={{ width: "100%", paddingHorizontal: 15, marginTop: 10 }}>
          <Text style={{ fontSize: 15, color: "black" }}>
            Xem lời mời kết bạn đã gửi tại trang Danh bạ Zalo
          </Text>
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ccc",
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
});

export default AddFriendContact;
