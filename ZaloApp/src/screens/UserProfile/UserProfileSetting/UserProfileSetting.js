import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
const { useSelector } = require("react-redux");

const UserSettingsScreen = ({navigation, route}) => {
  const [isFriendMarked, setIsFriendMarked] = React.useState(false);
  const [isNotificationEnabled, setIsNotificationEnabled] = React.useState(false);
  const [isHideMyDiary, setIsHideMyDiary] = React.useState(false);
  const [isHideUserDiary, setIsHideUserDiary] = React.useState(false);
  
  const user = useSelector((state) => state.userSlice.value);
  return (
    <ScrollView style={styles.container}>
      <View style={styles.userHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <AntDesign name="left" size={18} color="#fff" style={{marginTop: 25}} />
            </TouchableOpacity>
            <Text style={styles.header}>{user.name}</Text>
      </View>

        <View style={styles.optionContainer}>
            {/* 1 */}
            <View>
                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Thông tin</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Đổi ảnh đại diện</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Đổi ảnh bìa</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Cập nhật giới thiệu bản thân</Text>
                    </TouchableOpacity>
                </View>
                
                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Ví của tôi</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* 2 */}
            <View>
                <View style={styles.optionItem}>
                    <Text style={styles.sectionHeader}>Cài đặt</Text>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Mã QR của tôi</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Quyền riêng tư</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Quản lý tài khoản</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.optionItem}>
                    <TouchableOpacity style={styles.option}>
                        <Text style={styles.optionText}>Cài đặt chung</Text>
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
    height: 90,
    backgroundColor: "#008efc",
    flexDirection: "row",
    alignItems: "flex-end",
    paddingLeft: 16,
    gap: 16,
    paddingBottom: 15,
  },
  header: {
    fontSize: 17,
    fontWeight: "500",
    color: "#fff",
    marginTop: 29,
  },
  sectionHeader: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: 15,
    color: "#007AFF",
    fontWeight: "500",
  },
  optionContainer: {
    gap: 8
  },
  optionItem: {
    paddingLeft: 16,
    backgroundColor: "#fff",
  },
  option: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E0E0E0",
  },
  optionText: {
    fontSize: 15,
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
