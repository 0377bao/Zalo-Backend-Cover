import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
} from "react-native";
import { Feather, Entypo } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AntDesign from "react-native-vector-icons/AntDesign";
import { useSelector } from "react-redux";

const EditProfile = ({navigation, route}) => {
  const user = useSelector((state) => state.userSlice.value);
  
  const formattedDob = new Date(user.dob).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  
  const [dobProfile, setDobProfile] = useState(formattedDob);
  const [genderProfile, setGenderProfile] = useState(user.gender);
  const [avatarProfile, setAvatarProfile] = useState(user.avatar);
  const [name, setName] = useState(user.name);
  console.log("UserName:", user.name);
  console.log("AvatarProfile:", avatarProfile);
  console.log("GenderProfile:", genderProfile);
  console.log("DOBProfile:", dobProfile);

  

  const handleChoosePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
        setAvatarProfile(result.assets[0].uri);
    }
  };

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
            name="close"
            size={20}
            color="white"
            style={{ marginBottom: 2 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerText}>Thông tin cá nhân</Text>
      </View>

      <View
        style={{
          width: "100%",
          backgroundColor: "#fff",
          alignItems: "center",
          paddingVertical: 20,
          gap: 5,
        }}
      >
        <View
          style={{
            flexDirection: "row",
          }}
        >
          <View style={styles.avatarContainer}>
            <Image source={
                avatarProfile ? 
                { uri: avatarProfile } : require("../../../../assets/img/Profile/Default profile.jpg")
            } style={styles.avatar} />
            <TouchableOpacity
              style={styles.cameraIcon}
              onPress={handleChoosePhoto}
            >
              <Entypo name="camera" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={{width: "70%"}}>
            {/* Name Field */}
            <View style={styles.row}>
              <TextInput
                style={styles.textInput}
                value={name}
                onChangeText={setName}
              />
              <Feather name="edit-3" size={18} color="#888" />
            </View>

            {/* DOB Field */}
            <View style={styles.row}>
              <TextInput
                style={styles.textInput}
                value={dobProfile}
                onChangeText={setDobProfile}
              />
              <Feather name="edit-3" size={18} color="#888" />
            </View>

            {/* Gender */}
            <View style={[styles.row, { justifyContent: "flex-start" }]}>
              <TouchableOpacity
                style={styles.radioGroup}
                onPress={() => setGenderProfile(true)}
              >
                <View
                  style={[
                    styles.radioCircle,
                    genderProfile === true && styles.radioSelected,
                  ]}
                />
                <Text style={styles.radioLabel}>Nam</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.radioGroup}
                onPress={() => setGenderProfile(false)}
              >
                <View
                  style={[
                    styles.radioCircle,
                    genderProfile === false && styles.radioSelected,
                  ]}
                />
                <Text style={styles.radioLabel}>Nữ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton}>
          <Text style={styles.saveText}>Lưu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default EditProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#eeeeee",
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
  avatarContainer: {
    position: "relative",
    marginBottom: 20,
    width: "30%",
    height: "100%",
    alignItems: "center",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 45,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  cameraIcon: {
    position: "absolute",
    top: 55,
    right: 15,
    backgroundColor: "#888",
    borderRadius: 12,
    padding: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    width: "95%",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
    justifyContent: "space-between",
  },
  textInput: {
    fontSize: 16,
    color: "#000",
    flex: 1,
  },
  radioGroup: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
  },
  radioCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#888",
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    backgroundColor: "#007bff",
    borderColor: "#007bff",
  },
  radioLabel: {
    fontSize: 16,
    color: "#000",
  },
  saveButton: {
    marginTop: 30,
    backgroundColor: "#d6e3ee",
    paddingVertical: 12,
    paddingHorizontal: 60,
    borderRadius: 25,
    width: "90%",
    alignItems: "center",
    justifyContent: "center",

  },
  saveText: {
    color: "#999",
    fontSize: 16,
  },
});
