import React from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import SuggestItem from "./SuggestItem/SuggestItem";

const Suggest = () => {
  const suggestList = [
    {
      id: 1,
      name: "Lời mời kết bạn",
      description: null,
      amountOfSuggestFriend: 0,
      icon: "user-group",
    },
    {
      id: 2,
      name: "Danh bạ máy",
      description: "Liên hệ có dùng Zalo",
      amountOfSuggestFriend: 0,
      icon: "address-book",
    },
    {
      id: 3,
      name: "Lịch sinh nhật",
      description: "Theo dõi lịch sinh nhật của bạn bè",
      amountOfSuggestFriend: 0,
      icon: "cake-candles",
    },
  ];
  return (
    <View style={styles.container}>
      <FlatList
        data={suggestList}
        renderItem={({ item }) => <SuggestItem item={item} />}
        keyExtractor={(item) => item.name}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    marginVertical: 10,
    backgroundColor: "white",
  },
});

export default Suggest;
