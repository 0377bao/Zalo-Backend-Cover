import React, {useState} from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Switch, Platform, FlatList, Modal, Dimensions, TouchableWithoutFeedback  } from "react-native";
import FontAwesome6 from "react-native-vector-icons/FontAwesome6";
import { GlobalHeader, StatusBarIOS } from "../../components";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
const { height } = Dimensions.get('window');

const UserProfile = ({ navigation, route }) => {
    const {otherData = {}} = route.params;

    const [modalVisible, setModalVisible] = useState(false);
    const [blockDiaryView, setBlockDiaryView] = useState(false);
    const [hideDiary, setHideDiary] = useState(false);
    
    const dataTool = [
        {
            id: 1,
            name: "Ảnh",
            iconName: "image",
            color: "#0069f6"
        },
        {
            id: 2,
            name: "Video",
            iconName: "video",
            color: "#38b665"
        },
    ];

    const ListItem = ({ item }) => (
        <TouchableOpacity style={style.listItem}>
            <FontAwesome6 name={item.iconName} color={item.color} size={17}/>
          <Text style={style.listLabel}>{item.name}</Text>
          <Text>2</Text>
        </TouchableOpacity>
    );

    return (
      <ScrollView
        contentContainerStyle={style.container}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={style.imageBGHeader}>
          <TouchableOpacity style={{ width: "100%", height: "100%" }}>
            <Image
              source={otherData.coverImage}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            ></Image>
          </TouchableOpacity>
          <View style={style.optionHeader}>
            <View style={style.optionFluid}>
              <View style={style.optionLeftItem}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <MaterialCommunityIcons
                    name="chevron-left"
                    size={28}
                    color="#f7f7f7"
                    style={{ elevation: 2 }}
                  />
                </TouchableOpacity>
              </View>

              <View style={style.optionRightItem}>
                <TouchableOpacity>
                  <MaterialCommunityIcons
                    name="phone-outline"
                    size={28}
                    color="#f7f7f7"
                    style={{ elevation: 2 }}
                  />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setModalVisible(true)}>
                  <MaterialCommunityIcons
                    name="account-cog-outline"
                    size={26}
                    color="#f7f7f7"
                    style={{ elevation: 2 }}
                  />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate("OtherUserSetting", { otherData })}>
                  <MaterialCommunityIcons
                    name="dots-horizontal"
                    size={28}
                    color="#f7f7f7"
                    style={{ elevation: 2 }}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={style.avatarContainer}>
          <TouchableOpacity style={style.avatarItem}>
            <Image
              source={otherData.image}
              style={{ width: "100%", height: "100%", borderRadius: 75 }}
            ></Image>
          </TouchableOpacity>
        </View>

        <View style={style.usernameContainer}>
          <Text style={{ fontSize: 18, fontWeight: "500" }}>
            {otherData.name}
          </Text>
          <TouchableOpacity>
            <MaterialCommunityIcons
              name="pencil-outline"
              size={20}
              color="black"
              style={{ elevation: 2 }}
            />
          </TouchableOpacity>
        </View>

        <View style={style.toolContainer}>
          <FlatList
            data={dataTool}
            horizontal
            scrollEnabled
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ListItem item={item} />}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={style.flatListContainer}
          />
        </View>

        <View style={style.diaryEntryContainer}>
          <Text style={style.description}>
            Chưa có hoạt động nào. Hãy trò chuyện để hiểu nhau hơn!
          </Text>
        </View>

        {/* Modal */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={style.modalBackground}>
              <TouchableWithoutFeedback>
                <View style={style.modalContainer}>
                  <Text style={style.modalTitle}>Cài đặt riêng tư</Text>
                  <View style={style.modalOption}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <MaterialCommunityIcons
                        name="account-cancel-outline"
                        size={20}
                        color="black"
                        style={{ marginRight: 10 }}
                      />
                      <Text style={{ fontSize: 15 }}>
                        Chặn xem nhật ký của tôi
                      </Text>
                    </View>
                    <Switch
                      value={blockDiaryView}
                      onValueChange={() => setBlockDiaryView(!blockDiaryView)}
                    />
                  </View>

                  <View style={style.modalOption}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <MaterialCommunityIcons
                        name="notebook-outline"
                        size={20}
                        color="black"
                        style={{ marginRight: 10 }}
                      />
                      <Text style={{ fontSize: 15 }}>
                        Ẩn nhật ký của người này
                      </Text>
                    </View>
                    <Switch
                      value={hideDiary}
                      onValueChange={() => setHideDiary(!hideDiary)}
                    />
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </ScrollView>
    );
};

export default UserProfile;

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },
  imageBGHeader: {
    width: "100%",
    height: Platform.OS === "ios" ? 245 : 200,
    justifyContent: "center",
    alignItems: "center",
    objectFit: "cover",
    position: "relative",
    zIndex: 1,
  },
  optionHeader: {
    position: "absolute",
    width: "100%",
    height: Platform.OS === "ios" ? 55 : 55,
    zIndex: 0,
    paddingVertical: Platform.OS === "ios" ? 50 : 15,
    top: 0,
  },
  optionFluid: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    height: 50,
  },
  optionLeftItem: {
    width: "35%",
    height: "100%",
    flexDirection: "row",
    paddingHorizontal: 10,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  optionRightItem: {
    width: "65%",
    height: "100%",
    flexDirection: "row",
    paddingHorizontal: 10,
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 20,
  },
  avatarContainer: {
    width: "100%",
    height: Platform.OS === "ios" ? 40 : 35,
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
    zIndex: 1,
    paddingVertical: 2,
  },
  avatarItem: {
    width: Platform.OS === "ios" ? 130 : 120,
    height: Platform.OS === "ios" ? 130 : 120,
    borderRadius: 75,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    padding: 4,
  },
  usernameContainer: {
    width: "100%",
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  toolContainer: {
    width: "100%",
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#f7f7f7",
  },
  flatListContainer: {
    paddingBottom: 16,
    paddingHorizontal: 10,
    gap: 5,
  },
  listItem: {
    alignItems: "center",
    padding: 16,
    borderRadius: 10,
    backgroundColor: "white",
    marginHorizontal: 4,
    flexDirection: "row",
    gap: 7,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    width: Platform.OS === "ios" ? 175 : 163,
  },
  icon: {
    width: 35,
    height: 35,
    marginBottom: 4,
  },
  listLabel: {
    fontSize: 15,
    color: "black",
  },
  diaryEntryContainer: {
    padding: 16,
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    shadowColor: "#000",
    flex: 1,
  },

  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333333",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#666666",
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  modalBackground: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    width: "100%",
    height: 190,
    padding: 20,
    backgroundColor: "#fff",
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  modalTitle: {
    fontWeight: "500",
    textAlign: "center",
    width: "100%",
    borderBottomColor: "#f7f7f7",
    borderBottomWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 10 : 0,
  },
  modalOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
  },
});