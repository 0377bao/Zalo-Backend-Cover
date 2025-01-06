import React from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Keyboard,
  Pressable,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome5";
import Icon5 from "react-native-vector-icons/MaterialCommunityIcons";
import Icon6 from "react-native-vector-icons/Ionicons";
import Icon7 from "react-native-vector-icons/Feather";
import { useEffect, useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
const GlobalHeader = (props) => {
  const { route } = props;
  const [showIcon, setShowIcon] = useState(false);
  const [input, setInput] = useState("");
  const inputRef = useRef();
  const renderRightIconByRouteName = (route = { name: "contact" }) => {
    switch (route.name.toLowerCase()) {
      case "chat": {
        return (
          <Pressable
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
              width: "100%",
            }}
          >
            <Icon5 name="qrcode-scan" size={20} color={"gray"} />
            <Icon name="plus" size={20} color={"gray"} />
          </Pressable>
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
            onPress={() => alert("hello anh em f8")}
          >
            <Icon name="user-plus" size={20} color={"gray"} />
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
            <Icon5 name="qrcode-scan" size={20} color={"gray"} />;
          </Pressable>
        );
      }
      case "timeline": {
        return (
          <Pressable
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 20,
              justifyContent: "center",
              width: "100%",
            }}
          >
            <Icon5 name="book-edit-outline" size={20} color={"gray"} />
            <Icon6 name="notifications-outline" size={20} color={"gray"} />
          </Pressable>
        );
      }
      case "profile": {
        return (
          <Pressable
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "flex-end",
            }}
          >
            <Icon7 name="settings" size={20} />;
          </Pressable>
        );
      }
    }
  };

  useEffect(() => {
    Keyboard.addListener("keyboardDidShow", () => {
      setShowIcon(true);
    });

    Keyboard.addListener("keyboardDidHide", () => {
      setShowIcon(false);

      return () => Keyboard.removeAllListeners();
    });
  });

  const handleOnPressSearch = (action) => {
    if (inputRef.current) {
      if (action == "search") inputRef.current.focus();
      else Keyboard.dismiss();
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          marginTop: Platform.OS === "ios" ? 35 : 0,
        },
      ]}
    >
      <Pressable
        style={{
          width: "8%",
          alignItems: "flex-start",
          backgroundColor: "transparent",
          padding: 5,
        }}
      >
        {!showIcon && (
          <Icon
            name="search"
            size={20}
            color={"gray"}
            onPress={() => handleOnPressSearch("search")}
          />
        )}
        {showIcon && (
          <Icon
            name="chevron-left"
            size={20}
            color={"gray"}
            onPress={() => handleOnPressSearch("back")}
          />
        )}
      </Pressable>
      <View
        style={{
          width: "65%",
          paddingHorizontal: 10,
          height: "100%",
          justifyContent: "center",
        }}
      >
        <TextInput
          placeholder="Tìm kiếm"
          style={{ width: "100%", fontSize: 17 }}
          ref={inputRef}
          onChangeText={(text) => setInput(text)}
        />
      </View>
      <View style={{ width: "20%" }}>
        {renderRightIconByRouteName({ name: "timeline" })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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

export default GlobalHeader;
