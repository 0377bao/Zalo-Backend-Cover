import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Pressable,
} from "react-native";
import FontAwesome6Icon from "react-native-vector-icons/FontAwesome6";
import CommentItem from "../CommentItem/CommentItem";

const CommentList = ({ item }) => {
  const dataComment = {
    id: 1,
    username: "Thúy Diễm",
    avatar:
      "https://didongviet.vn/dchannel/wp-content/uploads/2024/03/24-hinh-nen-dien-thoai-dep-nhat-hien-nay-didongviet.jpg",
    content: "Trời hôm nay rất đẹp",
    tagFriend: ["Nguyễn Văn Nam", "Minh Phụng"],
    createAt: "19 phút trước",
    reply: [
      {
        id: 2,
        username: "Nguyễn Văn Nam",
        avatar:
          "http://t2.gstatic.com/licensed-image?q=tbn:ANd9GcQlO_2ts2YDGtpdafB8JDZzGVfyKlmFCn7paIJmTsKhfbev0I3O-OoMwgHJUDjSTc-KbjZge4_FgB2BUqVblVM",
        content: "Tôi cũng nghĩ vậy",
        tagFriend: ["Lê Phong"],
        createAt: "20 phút trước",
      },
      {
        id: 3,
        username: "Nguyễn Văn Nam",
        avatar:
          "http://t2.gstatic.com/licensed-image?q=tbn:ANd9GcQlO_2ts2YDGtpdafB8JDZzGVfyKlmFCn7paIJmTsKhfbev0I3O-OoMwgHJUDjSTc-KbjZge4_FgB2BUqVblVM",
        content: "Tôi cũng nghĩ vậy",
        tagFriend: [],
        createAt: "20 phút trước",
      },
      {
        id: 4,
        username: "Nguyễn Văn Quyết",
        avatar:
          "http://t2.gstatic.com/licensed-image?q=tbn:ANd9GcQlO_2ts2YDGtpdafB8JDZzGVfyKlmFCn7paIJmTsKhfbev0I3O-OoMwgHJUDjSTc-KbjZge4_FgB2BUqVblVM",
        content: "Tôi cũng nghĩ vậy !!!",
        tagFriend: [],
        createAt: "21 phút trước",
      },
    ],
  };
  const [maxRenderReplyComment, setMaxRenderReplyComment] = useState(2);
  const defaultReplyCommentShow = 2;
  return (
    <View style={styles.container}>
      {dataComment != null && dataComment != undefined && (
        <View style={{ width: "100%", marginBottom: 8 }}>
          <CommentItem item={dataComment} />
          {dataComment.reply.length > 0 &&
            dataComment.reply.map(
              (replyItem, index) =>
                index < maxRenderReplyComment && (
                  <View
                    key={index}
                    style={{
                      marginLeft: 60,
                      flexWrap: "wrap",
                      marginRight: 17,
                    }}
                  >
                    <CommentItem item={replyItem} />
                  </View>
                )
            )}
          {dataComment.reply.length > defaultReplyCommentShow &&
            maxRenderReplyComment <= dataComment.reply.length - 1 && (
              <TouchableOpacity
                style={{
                  marginLeft: 60,
                  paddingHorizontal: 30,
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 5,
                  height: 25,
                }}
                onPress={() => setMaxRenderReplyComment((prev) => prev * 2)}
              >
                <FontAwesome6Icon
                  name="chevron-down"
                  size={20}
                  style={{ width: "15%" }}
                />
                <Text style={{ fontSize: 15, color: "#3f3f3f" }}>
                  Hiển thị thêm tin nhắn
                </Text>
              </TouchableOpacity>
            )}
          {maxRenderReplyComment > defaultReplyCommentShow &&
            maxRenderReplyComment >= dataComment.reply.length && (
              <TouchableOpacity
                style={{
                  marginLeft: 60,
                  paddingHorizontal: 30,
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 5,
                  height: 25,
                }}
                onPress={() => setMaxRenderReplyComment(2)}
              >
                <FontAwesome6Icon
                  name="chevron-up"
                  size={20}
                  style={{ width: "15%" }}
                />
                <Text style={{ fontSize: 15, color: "#3f3f3f" }}>
                  Thu gọn tin nhắn
                </Text>
              </TouchableOpacity>
            )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
});

export default CommentList;
