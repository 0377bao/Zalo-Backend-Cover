import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
const UserSettingsScreen = ({navigation, route}) => {
  const [isFriendMarked, setIsFriendMarked] = React.useState(false);
  const [isNotificationEnabled, setIsNotificationEnabled] = React.useState(false);
  const [isHideMyDiary, setIsHideMyDiary] = React.useState(false);
  const [isHideUserDiary, setIsHideUserDiary] = React.useState(false);
  const {otherData} = route.params;
  return (
    <ScrollView style={styles.container}>
      <View style={styles.userHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <AntDesign name="left" size={18} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.header}>{otherData.name}</Text>
      </View>

        <View style={styles.optionContainer}>
            <View>
                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Thông tin</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Đổi tên gợi nhớ</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <View style={styles.switchRow}>
                        <Text style={styles.optionText}>Đánh dấu bạn thân</Text>
                        <Switch value={isFriendMarked} onValueChange={setIsFriendMarked} />
                    </View>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Giới thiệu cho bạn</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View>
                <View style={styles.optionItem}>
                    <Text style={styles.sectionHeader}>Thông báo</Text>
                    <View style={styles.switchRow}>
                        <Text style={styles.optionText}>Nhận thông báo về hoạt động mới của {"\n"}người này</Text>
                        <Switch value={isNotificationEnabled} onValueChange={setIsNotificationEnabled} />
                    </View>
                </View>
            </View>

            <View>
                <View style={styles.optionItem}>
                    <Text style={styles.sectionHeader}>Cài đặt riêng tư</Text>
                    <View style={styles.switchRow}>
                        <Text style={styles.optionText}>Chặn xem nhật ký của tôi</Text>
                        <Switch value={isHideMyDiary} onValueChange={setIsHideMyDiary} />
                    </View>
                </View>

                <View style={styles.optionItem}>
                    <View style={styles.switchRow}>
                        <Text style={styles.optionText}>Ẩn nhật ký của người này</Text>
                        <Switch value={isHideUserDiary} onValueChange={setIsHideUserDiary} />
                    </View>
                </View>
            </View>

            <View>
                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Báo xấu</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.deleteButton}>
                        <Text style={styles.deleteText}>Xóa bạn</Text>
                    </TouchableOpacity>
                </View>
                </View>
        </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E0E0E0",
  },

  userHeader: {
    width: "100%",
    height: 70,
    backgroundColor: "#008efc",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    gap: 16,
  },
  header: {
    fontSize: 17,
    fontWeight: "500",
    color: "#fff",
  },
  sectionHeader: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "500",
  },
  optionContainer: {
    gap: 10
  },
  optionItem: {
    paddingLeft: 16,
    backgroundColor: "#fff",
  },
  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  optionText: {
    fontSize: 16,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  deleteButton: {
    paddingVertical: 10
  },
  deleteText: {
    fontSize: 16,
    color: "#FF3B30",
  },
});

export default UserSettingsScreen;
