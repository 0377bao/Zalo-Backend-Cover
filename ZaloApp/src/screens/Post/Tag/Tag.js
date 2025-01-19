import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Platform,
  FlatList,
  Pressable,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import { TagItem } from "../../../components";
import { convertTitleOptionTagFriend } from "../../../utilities";

const Tag = ({ visible = false, onClose, optionTagFriend }) => {
  const dataOption = [
    {
      id: 1,
      title: "Tất cả bạn bè",
      description: "Bạn bè trên Zalo, trừ danh sách bị chặn",
      iconLeft: "users",
      iconRight: null,
      radioIcon: true,
    },
    {
      id: 2,
      title: "Mình tôi",
      description: "Chỉ mình tôi",
      iconLeft: "lock",
      iconRight: null,
      radioIcon: true,
    },
    {
      id: 3,
      title: "Bạn bè từ danh bạ",
      description: "Chọn bạn được xem từ danh bạ",
      iconLeft: "user-check",
      iconRight: "chevron-right",
      radioIcon: false,
    },
    {
      id: 4,
      title: "Bạn bè trong nhóm",
      description: "Chọn bạn được xem từ nhóm",
      iconLeft: "user-check",
      iconRight: "chevron-right",
      radioIcon: false,
    },
    {
      id: 5,
      title: "Bạn bè ngoại trừ",
      description: "Chọn bạn không được xem",
      iconLeft: "user-minus",
      iconRight: "chevron-right",
      radioIcon: true,
    },
  ];

  const [chooseOptionFriend, setChooseOptionFriend] = useState("AllFriend");

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={styles.container}>
        {/** header */}
        <LinearGradient
          colors={["#0087fd", "#07a8f8"]}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 1, y: 0.8 }}
          style={[
            styles.header,
            {
              height: Platform.OS === "ios" ? 90 : 50,
              paddingTop: Platform.OS == "ios" ? 30 : 0,
            },
          ]}
        >
          <Pressable style={{ width: "10%" }} onPress={onClose}>
            <FontAwesome6Icon
              name="xmark"
              size={20}
              style={{ width: "100%", color: "white" }}
            />
          </Pressable>
          <Text style={{ fontSize: 20, color: "white" }}>Quyền xem</Text>
        </LinearGradient>

        {/** option for post */}
        <FlatList
          data={dataOption}
          renderItem={({ item, index }) => (
            <TagItem
              iconLeft={item.iconLeft}
              iconRight={item.iconRight}
              title={item.title}
              description={item.description}
              defaultCheck={chooseOptionFriend}
              radioIcon={item.radioIcon}
              onPress={() => {
                setChooseOptionFriend(convertTitleOptionTagFriend(item.title));
                // xét lại tiêu đề của việc tag bạn bè vào bài viết
                optionTagFriend({
                  name: item.title,
                  description:
                    item.title === "Tất cả bạn bè"
                      ? "Xem bởi bạn bè trên Zalo"
                      : item.description,
                });
                // đóng modal khi đã xét xong tiêu đề
                onClose();
              }}
            />
          )}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    paddingHorizontal: 15,
    alignItems: "center",
  },
});

export default Tag;
