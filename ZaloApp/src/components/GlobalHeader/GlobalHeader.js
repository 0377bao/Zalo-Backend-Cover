import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
  Pressable,
  Platform,
  StatusBar,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome5";
import Icon5 from "react-native-vector-icons/MaterialCommunityIcons";
import Icon6 from "react-native-vector-icons/Ionicons";
import Icon7 from "react-native-vector-icons/Feather";
import Icon8 from "react-native-vector-icons/Fontisto";
import React, { useEffect, useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
const GlobalHeader = (props) => {
  const { route, navigation } = props;
  const [showIcon, setShowIcon] = useState(false);
  const [input, setInput] = useState("");
  const inputRef = useRef();
 
  const renderRightIconByRouteName = (route, navigation, showIcon) => {
    switch (route.name.toLowerCase()) {
      case "chatlist": {
        return (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-around",
              width: "100%",
            }}
          >
            <Pressable
            onPress={() => navigation.navigate("QRScanScreen")}
            >
              <Icon5 name="qrcode-scan" size={22} color={"white"} />
            </Pressable>
            {!showIcon ? (
              <Pressable>
                <Icon name="plus" size={22} color={"white"} />
              </Pressable>
            ) : (
              <></>
            )}
          </View>
        );
      }
      case "contact": {
        return (
          <Pressable
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "flex-end",
            }}
            onPress={() => navigation.navigate("AddFriend")}
          >
            <Icon name="user-plus" size={22} color={"white"} />
          </Pressable>
        );
      }
      case "explore": {
        return (
          <Pressable
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "flex-end",
            }}
          >
            <Icon5 name="qrcode-scan" size={22} color={"white"} />;
          </Pressable>
        );
      }
      case "timeline": {
        const { openNotification } = props;
        return (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 20,
              justifyContent: showIcon == true ? "flex-end" : "space-around",
              width: "100%",
            }}
          >
            <Pressable>
              <Icon7 name="edit" size={22} color={"white"} />
            </Pressable>

            {!showIcon ? (
              <Pressable onPress={openNotification}>
                <Icon8 name="bell" size={22} color={"white"} />
              </Pressable>
            ) : (
              <></>
            )}
          </View>
        );
      }
      case "profile": {
        const { userName, avatar, phone, gender, dob  } = props.route || {};
        console.log("Retrieved userName: ", userName);
        console.log("Retrieved avatar: ", avatar);
        console.log("Retrieved phone: ", phone);
        console.log("Retrived gender:", gender);
        console.log("Retrieved dob:", dob);
        return (
          <Pressable
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "flex-end",
            }}
            onPress={() => navigation.navigate("Setting", {userName, avatar, phone, gender, dob})}
          >
            <Icon7 name="settings" size={22} color={"white"} />;
          </Pressable>
        );
      }
    }
  };

  const handleOnPressSearch = (action) => {
    if (inputRef.current) {
      if (action == "search") inputRef.current.focus();
      else Keyboard.dismiss();
    }
  };

  return (
    <LinearGradient
      colors={["#0087fd", "#07a8f8"]}
      start={{ x: 0.5, y: 1 }}
      end={{ x: 1, y: 0.8 }}
      style={styles.container}
    >
      <Pressable
        style={{
          width: "10%",
          alignItems: "flex-start",
          backgroundColor: "transparent",
          padding: 5,
        }}
      >
        {!showIcon && (
          <Icon
            name="search"
            size={22}
            color={"white"}
            onPress={() => handleOnPressSearch("search")}
          />
        )}
        {showIcon && (
          <Icon
            name="chevron-left"
            size={22}
            color={"white"}
            onPress={() => handleOnPressSearch("back")}
          />
        )}
      </Pressable>
      <View
        style={{
          width: showIcon == true ? "75%" : "65%",
          paddingHorizontal: 5,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: !showIcon ? "transparent" : "white",
          height: "80%",
          borderRadius: 8,
        }}
      >
        <TextInput
          placeholder="Tìm kiếm"
          placeholderTextColor={"white"}
          style={{
            width: "100%",
            fontSize: 16,
            color: "black",
            height: "100%",
          }}
          ref={inputRef}
          onChangeText={(text) => setInput(text)}
          onFocus={() => setShowIcon(true)}
          onBlur={() => setShowIcon(false)}
        />
      </View>
      <View
        style={{
          width: showIcon == true ? "10%" : "20%",
        }}
      >
        {renderRightIconByRouteName(route, navigation, showIcon)}
      </View>
      <StatusBar />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default GlobalHeader;
