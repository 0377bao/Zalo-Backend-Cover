import React, { useState } from "react";
import {
  View,
  Image,
  StyleSheet,
  Pressable,
  Text,
  StatusBar,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";

const Calling = ({ navigation, route }) => {
  const [statusCalling, setStatusCalling] = useState({
    waiting: true,
    inCall: false,
    ending: false,
  });
  const [isMuteVolume, setIsMuteVolume] = useState(false);
  const [isMuteMicrophone, setIsMuteMicrophone] = useState(false);

  // handle mute volume
  const handleMuteVolume = () => {
    return isMuteVolume == true
      ? setIsMuteVolume(false)
      : setIsMuteVolume(true);
  };

  // hanle mute microphone
  const handleMuteMicrophone = () => {
    return isMuteMicrophone == true
      ? setIsMuteMicrophone(false)
      : setIsMuteMicrophone(true);
  };

  // handle end calling
  const handleEndCalling = () => {
    // kết thúc cuộc gọi
    // chuyển hướng về màn hình trước đó
  };

  // handle open camera
  const handleOpenCamera = () => {};
  return (
    <View style={styles.container}>
      {/** Header */}
      <View style={styles.headerCall}>
        <Pressable
          style={styles.buttonOfHeader}
          onPress={() => navigation.goBack("")}
        >
          <FontAwesome6Icon
            name="chevron-left"
            size={20}
            color={statusCalling.inCall ? "white" : "#3e7fd9"}
          />
        </Pressable>
        <Text style={styles.textInHeader}>Zalo</Text>
        <Pressable
          style={styles.buttonOfHeader}
          onPress={() => handleOpenCamera()}
        >
          <FontAwesome6Icon
            name="video"
            size={20}
            color={statusCalling.inCall ? "white" : "#3e7fd9"}
          />
        </Pressable>
      </View>
      {/** Avatar User In Calling */}
      <View style={styles.avatarContainer}>
        <View style={{ height: 50 }} />
        <Image
          source={{
            uri: "https://smilemedia.vn/wp-content/uploads/2022/09/cach-chup-hinh-the-dep.jpeg",
          }}
          style={styles.avatarUser}
        />
        <Text style={styles.textUserInAvatar}>Maria</Text>
        {statusCalling.waiting && (
          <Text style={styles.textInAvatarContainer}>Đang đổ chuông</Text>
        )}
        {statusCalling.inCall && (
          <Text
            style={[
              styles.textInAvatarContainer,
              {
                color: statusCalling.inCall ? "green" : "white",
              },
            ]}
          >
            00.00
          </Text>
        )}
      </View>
      {/** Option Calling */}
      <View style={styles.optionContainer}>
        <View style={styles.groupButtonInOptionContainer}>
          <Pressable
            style={styles.buttonInOptionContainer}
            onPress={() => handleMuteVolume()}
          >
            {!isMuteVolume && (
              <FontAwesome6Icon
                name="volume-high"
                size={24}
                style={{ textAlign: "center", color: "white" }}
              />
            )}
            {isMuteVolume && (
              <FontAwesome6Icon
                name="volume-xmark"
                size={24}
                style={{ textAlign: "center", color: "white" }}
              />
            )}
          </Pressable>
          <Text style={styles.textButtonInOptionContainer}>Loa</Text>
        </View>
        <View style={styles.groupButtonInOptionContainer}>
          <Pressable
            style={[
              styles.buttonInOptionContainer,
              {
                transform: [{ rotate: "135deg" }],
                backgroundColor: "#f2655e",
              },
            ]}
            onPress={() => handleEndCalling()}
          >
            <FontAwesome6Icon
              name="phone"
              size={24}
              style={{
                textAlign: "center",
                color: "white",
              }}
            />
          </Pressable>
          <Text style={styles.textButtonInOptionContainer}>Kết thúc</Text>
        </View>
        <View style={styles.groupButtonInOptionContainer}>
          <Pressable
            style={styles.buttonInOptionContainer}
            onPress={() => handleMuteMicrophone()}
          >
            {!isMuteMicrophone && (
              <FontAwesome6Icon
                name="microphone"
                size={24}
                style={{
                  textAlign: "center",
                  color: statusCalling.inCall ? "white" : "#3e7fd9",
                }}
              />
            )}
            {isMuteMicrophone && (
              <FontAwesome6Icon
                name="microphone-slash"
                size={24}
                style={{
                  textAlign: "center",
                  color: statusCalling.inCall ? "white" : "#3e7fd9",
                }}
              />
            )}
          </Pressable>
          <Text style={styles.textButtonInOptionContainer}>Mic</Text>
        </View>
      </View>
      <StatusBar style="auto" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    width: "100%",
    paddingHorizontal: 15,
    backgroundColor: "#1068fe",
  },
  headerCall: {
    width: "100%",
    flex: 0.5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  buttonOfHeader: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0353cc",
  },
  textUserInAvatar: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
    marginTop: 10,
  },
  textInHeader: {
    fontSize: 18,
    fontWeight: 700,
    color: "white",
  },
  avatarContainer: {
    flex: 3,
    flexDirection: "column",
    alignItems: "center",
  },
  avatarUser: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  textInAvatarContainer: {
    fontSize: 16,
    fontWeight: 500,
    color: "white",
    marginTop: 10,
  },
  optionContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  groupButtonInOptionContainer: {
    alignItems: "center",
  },
  buttonInOptionContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#0353cc",
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  textButtonInOptionContainer: {
    fontSize: 16,
    fontWeight: 600,
    color: "white",
  },
});

export default Calling;
