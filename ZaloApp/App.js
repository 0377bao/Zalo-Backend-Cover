import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import Home from "./src/navigation/Home";
import store from "./src/redux/store";
import { Provider } from "react-redux";
import { Socket } from "socket.io-client";
import { useEffect } from "react";
import { initSocket } from "./src/redux/slice/SocketReducer";
import { useDispatch } from "react-redux";

const URL = "http://localhost:3004";

export default function App() {
  const socket = null;
  const dispatch = useDispatch();

  useEffect(() => {
    socket = new Socket(URL);
    if (socket) {
      dispatch(initSocket({ payload: socket }));
      console.log("Init socket success!!!");
    }
    return () => {
      socket.disconnect();
      console.log("Disconnect socket success!!!");
    };
  }, []);

  return (
    <Provider store={store}>
      <Home />;
    </Provider>
  );
}
