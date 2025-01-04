import React from "react";
import { View, Text, StyleSheet, Keyboard, Platform } from "react-native";
import { GlobalHeader } from "../../components";
import { useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

const Contact = () => {
  const Wrapper = Platform.OS === "ios" ? SafeAreaView : View;
  return (
    <Wrapper
      style={[
        styles.container,
        {
          paddingTop: Platform.OS === "ios" ? -5 : 0,
        },
      ]}
    >
      <GlobalHeader />
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});

export default Contact;
