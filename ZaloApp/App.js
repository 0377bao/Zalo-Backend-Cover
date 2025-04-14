import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import Home from "./src/navigation/Home";
import store from "./src/redux/store";
import { Provider } from "react-redux";
import { SocketProvider } from "./src/context/SocketProvider";
export default function App() {
  return (
    <Provider store={store}>
      <SocketProvider>
        <Home />;
      </SocketProvider>
    </Provider>
  );
}
