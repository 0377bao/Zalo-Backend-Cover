import React from "react";
import { View, Platform } from "react-native";

const StatusBarIOS = () => {
  return (
    <>
      {Platform.OS == "ios" && (
        <View style={{ width: "100%", height: 40, backgroundColor: "white" }} />
      )}
    </>
  );
};

export default StatusBarIOS;
