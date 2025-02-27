import React, {useEffect} from "react";
import { View, Text, StyleSheet, Image, StatusBar } from "react-native";
import { useNavigation } from "@react-navigation/native";

const OnBoarding = () => {

    const navigation = useNavigation();

    useEffect(() => {
      const timer = setTimeout(() => {
        navigation.replace("WelcomeCarousel");
      }, 1000);
      return () => clearTimeout(timer);
    }, [navigation]);

  return (
    <View style={styles.container}>
        <Image source={require("../../../assets/img/OnBoarding/Zalo_Onboarding.jpg")} 
        style={{width: "100%", height: "100%", objectFit: "cover", resizeMode: "cover"}}
        />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    resizeMode: "cover",
    objectFit: "cover", 
  }
});

export default OnBoarding;
