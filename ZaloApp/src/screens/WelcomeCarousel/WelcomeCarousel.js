import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  Modal,
  StatusBar,
  Platform,
} from "react-native";
import { StatusBarIOS } from "../../components";
import Feather from "react-native-vector-icons/Feather";
const { width } = Dimensions.get("window");
import { SafeAreaView } from "react-native-safe-area-context";

const slides = [
  {
    id: "1",
    text: "Gọi video ổn định",
    desc: "Trò chuyện thật đã với hình ảnh sắc nét, tiếng chất, âm chuẩn dưới mọi điều kiện mạng",
    image: require("../../../assets/img/WelcomeCarousel/slides/slide1.png"),
  },
  {
    id: "2",
    text: "Chat nhóm tiện lợi",
    desc: "Cùng trao đổi, giữ liên lạc với gia đình, bạn bè và đồng nghiệp mọi lúc mọi nơi",
    image: require("../../../assets/img/WelcomeCarousel/slides/slide2.png"),
  },
  {
    id: "3",
    text: "Gửi ảnh nhanh chóng",
    desc: "Chia sẻ hình ảnh chất lượng cao với bạn bè và người thân nhanh chóng và dễ dàng",
    image: require("../../../assets/img/WelcomeCarousel/slides/slide3.png"),
  },
  {
    id: "4",
    text: "Nhật ký bạn bè",
    desc: "Nơi cập nhật hoạt động mới nhất của những người bạn quan tâm",
    image: require("../../../assets/img/WelcomeCarousel/slides/slide4.png"),
  },
  {
    id: "5",
    text: "",
    desc: "",
    image: require("../../../assets/img/WelcomeCarousel/Logo-Zalo.png"),
  },
];

const WelcomeCarousel = ({ navigation }) => {
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [language, setLanguage] = useState("Tiếng Việt");

  const onViewableItemsChanged = ({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* <StatusBarIOS /> */}
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[
          styles.languageButton,
          { top: Platform.OS === "ios" ? 45 : 20 },
        ]}
      >
        <Text style={styles.languageText}>{language} ▼</Text>
      </TouchableOpacity>

      {currentIndex === 4 ? (
        <Text style={styles.logo}></Text>
      ) : (
        <Text style={styles.logo}>Zalo</Text>
      )}

      <View style={{ width: "100%", height: 300 }}>
        <FlatList
          ref={flatListRef}
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          onViewableItemsChanged={onViewableItemsChanged}
          renderItem={({ item }) => (
            <View style={styles.slide}>
              <Image source={item.image} style={styles.image} />
              <View style={{ alignItems: "center" }}>
                <Text style={styles.title}>{item.text}</Text>
                <Text style={styles.description}>{item.desc}</Text>
              </View>
            </View>
          )}
        />
      </View>

      <View style={styles.dotsContainer}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[styles.dot, currentIndex === index && styles.activeDot]}
          />
        ))}
      </View>

      <View style={{ width: "100%", alignItems: "center" }}>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginText}>Đăng nhập</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.registerButton}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.registerText}>Tạo tài khoản mới</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={{ fontWeight: "500", fontSize: 16 }}>
                Chọn ngôn ngữ
              </Text>
            </View>
            <View>
              <TouchableOpacity
                onPress={() => {
                  setLanguage("Tiếng Việt");
                  setModalVisible(false);
                }}
                style={styles.modalOption}
              >
                <Text style={styles.modalText}>Tiếng Việt</Text>
                {language === "Tiếng Việt" && (
                  <Feather name="check" style={styles.checkMark} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setLanguage("English");
                  setModalVisible(false);
                }}
                style={styles.modalOption}
              >
                <Text style={styles.modalText}>English</Text>
                {language === "English" && (
                  <Feather name="check" style={styles.checkMark} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <StatusBar style="auto" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-evenly",
    backgroundColor: "white",
  },
  languageButton: {
    position: "absolute",
    top: 20,
    right: 20,
    padding: 7,
    backgroundColor: "white",
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  languageText: {
    fontSize: 14,
    color: "#333",
  },
  logo: {
    fontSize: 40,
    fontWeight: "500",
    color: "#007AFF",
    marginTop: 50,
  },
  slide: {
    width,
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 20,
  },
  image: {
    width: 180,
    height: 180,
    marginBottom: 10,
    resizeMode: "contain",
    objectFit: "contain",
  },
  title: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 15,
  },
  description: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    marginBottom: 5,
    paddingHorizontal: 15,
  },
  dotsContainer: {
    flexDirection: "row",
    marginBottom: 10,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    height: 20,
    position: "relative",
    bottom: 50,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ccc",
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: "#007AFF",
  },
  loginButton: {
    backgroundColor: "#007AFF",
    width: width * 0.8,
    padding: 15,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 10,
    marginTop: 5,
  },
  loginText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  registerButton: {
    backgroundColor: "#E8E8E8",
    width: width * 0.8,
    padding: 15,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 5,
  },
  registerText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    width: "100%",
    height: 180,
    backgroundColor: "white",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  modalHeader: {
    width: "100%",
    height: 50,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  modalOption: {
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  modalText: {
    fontSize: 16,
    color: "#000",
  },
  checkMark: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "500",
  },
});

export default WelcomeCarousel;
