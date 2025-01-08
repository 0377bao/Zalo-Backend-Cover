import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";

const ChangeAccount = ({ navigation }) => {
  return (
    <ScrollView contentContainerStyle={style.container}>
      {/* 1 */}
      <View style={[style.componentItem, { backgroundColor: "#eef2f3" }]}>
        <Text style={{ fontSize: 15, fontWeight: "500" }}>
          Thêm tài khoản để đăng nhập nhanh.
        </Text>
      </View>

      {/* 2: User Login Data */}
        {/* 2.1 Component Here */}
        <TouchableOpacity style={[style.componentItem, { flex: 0.15, paddingHorizontal: 10 }]}>
          <View style={style.itemGroup}>
            <View style={style.avatarIcon}>
              <Image
                style={{ width: 60, height: 60, borderRadius: 50 }}
                source={require("../../../assets/img/Profile/Default profile.jpg")}
              />
              {/* Checked absolute here */}
            </View>

            <View style={style.itemRightGroup}>
              <View style={style.content}>
                <Text style={{ fontSize: 16, fontWeight: "500" }}>
                  Đồng Mạnh Dũng
                </Text>
              </View>

              <View style={style.status}>
                <Text style={{ color: "#747373" }}>Đã đăng nhập</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        
        
        
        

      {/* 3: Add Account button */}
      <TouchableOpacity style={[style.componentItem, { flex: 0.15, paddingHorizontal: 10}]}>
        <View style={style.itemGroup}>
          <View style={style.avatarIcon}>
                <View style={{width: 60, height: 60, borderRadius: 50, backgroundColor: "#eef2f3", justifyContent: 'center', alignItems: 'center'}}>
                    <FontAwesome6Icon name="plus" size={30} color="#4aacf7" />
                </View>
          </View>

          <View style={[style.itemRightGroup, {borderBottomWidth: 0}]}>
            <View style={style.content}>
              <Text style={{ fontSize: 18, fontWeight: "500", color: '#4aacf7' }}>
                Thêm tài khoản
              </Text>
            </View>

            <View style={style.status}>
              {/* Nothing here */}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default ChangeAccount;

const style = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    width: "100%",
    backgroundColor: "#fff",
  },
  componentItem: {
    flex: 0.075,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  itemGroup: {
    width: "100%",
    height: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  avatarIcon: {
    width: "20%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  itemRightGroup: {
    width: "80%",
    height: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomColor: "#e9e9e9",
    borderBottomWidth: 0.5,
  },
  content: {
    width: "55%",
    height: "100%",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingLeft: 10,
  },
  status: {
    width: "45%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
});
