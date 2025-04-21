import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import Checkbox from "expo-checkbox";

const FriendItem = ({
  id,
  name = "Quyn",
  image = "https://d1hjkbq40fs2x4.cloudfront.net/2017-08-21/files/landscape-photography_1645.jpg",
  phone = "",
  timeActivated = "2 phút trước",
  beLongToTab = "",
  isCheckedStatus = false,
  hiddenFilter = false,
  onPressCheckBox = () => {},
}) => {
  return (
    <>
      {!hiddenFilter && (
        <TouchableOpacity
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 24,
          }}
          onPress={() => {
            console.log("📞 Clicked Friend:", { id, name, phone });
            onPressCheckBox(!isCheckedStatus, {
              id,
              name,
              image,
              phone,
              beLongToTab,
              timeActivated,
            });
          }}
        >
          <View
            style={{
              width: "13%",
              backgroundColor: "white",
              height: 40,
              alignItems: "flex-start",
              justifyContent: "center",
              paddingLeft: 5,
            }}
          >
            <Checkbox
              style={{
                width: 25,
                height: 25,
                borderRadius: 12.5,
                borderColor: "#dadada",
              }}
              value={isCheckedStatus}
            />
          </View>
          <View
            style={{
              width: "80%",
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View style={{ width: 48, height: 48, borderRadius: 25 }}>
              <Image
                source={{
                  uri: `${image}`,
                }}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 30,
                }}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text style={{ fontSize: 16, color: "black", fontWeight: 500 }}>
                {name}
              </Text>
              <Text style={{ fontSize: 15, color: "#999ea4", marginTop: 4 }}>
                {timeActivated}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    </>
  );
};

export default FriendItem;

