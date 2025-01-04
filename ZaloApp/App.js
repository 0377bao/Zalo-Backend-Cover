import { StyleSheet, Text, View, Platform, StatusBar } from "react-native";
import { Contact } from "./src/screens";
import { SafeAreaView } from "react-native-safe-area-context";

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Contact />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
