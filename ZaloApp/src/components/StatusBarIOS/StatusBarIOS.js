import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View, Platform } from "react-native";

const StatusBarIOS = () => {
  return (
    <>
      {Platform.OS == "ios" && (
        <LinearGradient
          colors={["#0087fd", "#07a8f8"]}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 1, y: 0.8 }}
          style={{ width: "100%", height: 40, backgroundColor: "white" }}
        />
      )}
    </>
  );
};

export default StatusBarIOS;
