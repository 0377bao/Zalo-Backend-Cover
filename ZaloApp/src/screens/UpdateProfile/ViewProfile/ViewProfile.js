import React, {useState, useEffect} from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { MaterialIcons, Feather, FontAwesome } from '@expo/vector-icons';
import AntDesign from "react-native-vector-icons/AntDesign";
import { useSelector } from "react-redux";
import axiosConfig from "../../../utilities/axios";
import { useDispatch } from "react-redux";
import { getUser, updateUser } from "../../../redux/slice/UserReducer";
const ViewProfile = ({navigation, route}) => {

  const user = useSelector((state) => state.userSlice.value);
  console.log("User:", user);

  const dispatch = useDispatch();
  const [currentUser, setCurrentUser] = useState(user);
  
    useEffect(() => {
      // khi web thay doi profile thi se cap nhat lai
      (async () => {
        try {
          const userInfo = await axiosConfig().get(
            `/user-service/api/user/getDetailUser/${user.userID}`
          );
          if(userInfo.data.status === "OK") {
            // dùng redux lưu thông tin user
            setCurrentUser(userInfo.data.data);
          }
      }
      catch (error) {
        console.log("Error fetching user info: ", error);
      }
      })();
      
    });
  
    useEffect(() => {
      dispatch(getUser(currentUser));
    }, [currentUser])

  const formattedDob = new Date(user.dob).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          {
            height: Platform.OS === "ios" ? 90 : 50,
            alignItems: Platform.OS === "ios" ? "flex-end" : "center",
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign
            name="left"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Thông tin cá nhân</Text>
      </View>

      <View style={{width: "100%", backgroundColor: "#fff", alignItems: "center",
        paddingVertical: 20, gap: 5
      }}>
          <Image
            source={
              user.avatar
                ? { uri: user.avatar }
                : require("../../../../assets/img/Profile/Default profile.jpg")
            }
            style={styles.avatar}
          />

          <View style={styles.infoRow}>
            <MaterialIcons name="person-outline" size={20} color="#666" />
            <Text style={styles.label}>Tên Zalo</Text>
            <Text style={styles.value}>{user.name}</Text>
          </View>

          <View style={styles.infoRow}>
            <Feather name="calendar" size={20} color="#666" />
            <Text style={styles.label}>Ngày sinh</Text>
            <Text style={styles.value}>{user.dob ? formattedDob : "Unknown"}</Text>
          </View>

          <View style={styles.infoRow}>
            <FontAwesome name="transgender" size={20} color="#666" />
            <Text style={styles.label}>Giới tính</Text>
            <Text style={styles.value}>{user.gender ? "Nam" : "Nữ"}</Text>
          </View>

          <TouchableOpacity style={styles.editButton}
          onPress={() => navigation.navigate("EditProfile")}>
          
            <Feather name="edit-3" size={16} color="#000" />
            <Text style={styles.editText}>Chỉnh sửa</Text>
          </TouchableOpacity>
      </View>
    </View>
  );
};

export default ViewProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eeeeee',
    alignItems: 'center',
  },
  header: {
    backgroundColor: "#0099FF",
    padding: 10,
    paddingLeft: 15,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    gap: 12,
    flexDirection: "row",
  },
  headerText: {
    color: "white",
    fontSize: 18,
    fontWeight: "500",
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 50,
    marginBottom: 15,
  },
  infoRow: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderColor: '#ccc',
    paddingVertical: 14,
  },
  label: {
    marginLeft: 10,
    fontSize: 16,
    color: '#888',
    flex: 1,
  },
  value: {
    fontSize: 16,
    color: '#000',
  },
  editButton: {
    marginTop: 30,
    backgroundColor: '#e5ebee',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    width: '90%',
    justifyContent: 'center',
  },
  editText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '500',
  },
});
