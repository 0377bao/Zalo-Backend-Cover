import React from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import SuggestItem from "./SuggestItem/SuggestItem";
import { useSelector } from "react-redux";

const Suggest = ({ navigation }) => {
  const countNotifyRequestFriend = useSelector(
    (state) => state.notifySlice.value.count
  );
  const suggestList = [
    {
      id: 1,
      name: "Lời mời kết bạn",
      description: null,
      amountOfSuggestFriend: countNotifyRequestFriend,
      icon: "user-group",
      linkScreen: "RequestFriendContact",
    },
    {
      id: 2,
      name: "Danh bạ máy",
      description: "Liên hệ có dùng Zalo",
      amountOfSuggestFriend: 0,
      icon: "address-book",
      linkScreen: "PhoneContact",
    },
    {
      id: 3,
      name: "Lịch sinh nhật",
      description: "Theo dõi lịch sinh nhật của bạn bè",
      amountOfSuggestFriend: 0,
      icon: "cake-candles",
      linkScreen: "BirthdayCalendar",
    },
  ];

  const handleTransferScreen = (name) => {
    switch (name.toLowerCase()) {
      case "requestfriendcontact": {
        return navigation.navigate("RequestFriendContact");
      }
      // case "phonecontact": {
      //   return navigation.navigate("PhoneContact");
      // }
      // case "birthdaycalendar": {
      //   return navigation.navigate("BirthdayCalendar");
      // }
    }
  };
  return (
    <View style={styles.container}>
      <FlatList
        data={suggestList}
        renderItem={({ item }) => (
          <SuggestItem
            item={item}
            onPress={() => handleTransferScreen(item.linkScreen)}
          />
        )}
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
