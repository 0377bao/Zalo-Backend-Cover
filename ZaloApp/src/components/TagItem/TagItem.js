import Checkbox from "expo-checkbox";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Platform,
  Pressable,
  TouchableOpacity,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import { convertTitleOptionTagFriend } from "../../utilities";

const TagItem = ({
  iconLeft,
  iconRight,
  title,
  description,
  radioIcon,
  defaultCheck,
  onPress,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/** check radio button */}
      <View style={styles.groupButton}>
        <View style={{ width: "50%" }}>
          {radioIcon && (
            <Checkbox
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                alignSelf: "center",
              }}
              value={convertTitleOptionTagFriend(title) === defaultCheck}
            />
          )}
        </View>
        <View style={{ width: "50%", alignContent: "center" }}>
          <FontAwesome6Icon name={iconLeft} size={20} color={"#d0d5d9"} />
        </View>
      </View>
      <View style={styles.content}>
        <View style={{ width: "90%" }}>
          <Text style={{ fontSize: 16, fontWeight: 600 }}>{title}</Text>
          <Text
            style={{
              fontSize: 14,
              fontWeight: 400,
              marginVertical: 5,
              color: "#95969a",
            }}
          >
            {description}
          </Text>
        </View>
        {iconRight != null && (
          <Pressable style={{ width: "10%" }}>
            <FontAwesome6Icon
              name="chevron-right"
              size={20}
              style={{ textAlign: "center" }}
              color={"#afafaf"}
            />
          </Pressable>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "white",
    height: 70,
    alignItems: "center",
    flexDirection: "row",
  },
  groupButton: {
    flexDirection: "row",
    width: "20%",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    width: "80%",
    paddingHorizontal: 5,
    borderBottomColor: "#e6e6e6",
    borderBottomWidth: 0.5,
    flexDirection: "row",
    alignItems: "center",
  },
});

export default TagItem;
