import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome6";

const SuggestItem = ({ item, onPress }) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: "rgb(0,135,253)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon
          name={item.icon}
          size={20}
          color={"white"}
          style={{ textAlign: "center" }}
        />
      </View>
      <View style={{ marginLeft: 10 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 5,
          }}
        >
          <Text style={{ fontSize: 16 }}>{item.name}</Text>
          {item.amountOfSuggestFriend > 0 && (
            <Text style={{ marginLeft: 5, fontSize: 16, color: "#ccc" }}>
              ({item.amountOfSuggestFriend})
            </Text>
          )}
        </View>
        {item.description != null && (
          <Text style={{ color: "gray", fontSize: 14 }}>
            {item.description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 50,
    paddingHorizontal: 15,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
});

export default SuggestItem;
