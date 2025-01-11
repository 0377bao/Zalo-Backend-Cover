import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Image,
  Pressable,
  TouchableOpacity,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import AntDesignIcon from "react-native-vector-icons/AntDesign";

const PostItem = ({ item }) => {
  const [like, setLike] = useState(false);
  return (
    <View style={styles.container}>
      {/** Header Post */}
      <View style={styles.headerPost}>
        <View
          style={{
            width: "90%",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <View style={{ width: 50, height: 50, borderRadius: 25 }}>
            <Image
              source={{
                uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvZr3ZgReTYWifTT4rRFIl4h506L_mViQRAQ&s",
              }}
              style={{ width: "100%", height: "100%", borderRadius: 25 }}
            />
          </View>
          <View style={{ width: "80%" }}>
            <Text style={{ fontSize: 17, fontWeight: "bold" }}>Thúy Diễm </Text>
            <Text style={{ fontSize: 14, color: "#6e6e6e" }}>19 giờ</Text>
          </View>
        </View>
        <View
          style={{
            width: "10%",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FontAwesome6Icon name="ellipsis" size={15} />
        </View>
      </View>

      {/** Caption */}
      <View style={styles.caption}>
        <Text style={{ fontSize: 16, lineHeight: 24, textAlign: "justify" }}>
          Hôm nay trời thật đẹp tôi muốn đi dạo và chả muốn làm gì cả. Cuốc sống
          chỉ thế thôi nên tận hưởng nó 1 cách vui tươi nhất.
        </Text>
        <Pressable style={{ marginTop: 5 }}>
          <Text style={{ fontSize: 15, color: "#6e6e6e" }}>Xem thêm...</Text>
        </Pressable>
      </View>

      {/** Picture post */}
      <View style={styles.picturePost}>
        <Image
          source={{
            uri: "https://media.wired.com/photos/598e35fb99d76447c4eb1f28/master/pass/phonepicutres-TA.jpg",
          }}
          style={{ width: "100%", height: "100%" }}
        />
      </View>

      {/** Reaction */}
      <View style={styles.reaction}>
        <View
          style={{
            width: "45%",
            height: 35,
            borderRadius: 20,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#f7f7f7",
          }}
        >
          <TouchableOpacity
            style={{
              width: "60%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
            onPress={() => setLike(!like)}
          >
            <View style={{ width: "25%" }}>
              {like && (
                <Image
                  source={require("../../../assets/img/IconImage/heart.png")}
                  style={{ width: 22, height: 22 }}
                />
              )}
              {!like && (
                <FontAwesome6Icon name="heart" size={20} color={"red"} />
              )}
            </View>

            <Text style={{ fontSize: 15, color: "#575757" }}>Thích</Text>
          </TouchableOpacity>
          <View
            style={{ width: 1, height: "80%", backgroundColor: "#dedede" }}
          />
          <View
            style={{
              width: "40%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Image
              source={require("../../../assets/img/IconImage/heart_small.png")}
              style={{ width: 20, height: 20 }}
            />
            <Text style={{ fontSize: 15, color: "#575757", fontWeight: 600 }}>
              6
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={{
            width: 50,
            height: 35,
            backgroundColor: "#f7f7f7",
            borderRadius: 15,
            alignItems: "center",
            justifyContent: "center",
            marginLeft: 15,
          }}
        >
          <AntDesignIcon
            name="message1"
            size={20}
            color={"#575757"}
            style={{ textAlign: "center" }}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    height: 550,
    backgroundColor: "white",
    marginBottom: 10,
  },
  headerPost: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    height: 65,
    paddingHorizontal: 15,
    backgroundColor: "white",
  },
  caption: {
    height: 105,
    backgroundColor: "white",
    paddingHorizontal: 15,
  },
  picturePost: {
    width: "100%",
    height: 330,
    backgroundColor: "white",
  },
  reaction: {
    width: "100%",
    height: 60,
    backgroundColor: "white",
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
  },
});

export default PostItem;
