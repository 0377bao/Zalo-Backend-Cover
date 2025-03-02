import React, { useState, useRef, useEffect, useLayoutEffect} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Platform,
  Image,
  StatusBar,
  Modal,
  TouchableWithoutFeedback ,
  KeyboardAvoidingView,
  Keyboard,
  Switch,
  ScrollView
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import AntDesign from "react-native-vector-icons/AntDesign";
import Feather from "react-native-vector-icons/Feather";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Octicons from "react-native-vector-icons/Octicons";
import {StatusBarIOS, ChooseImageItem} from '../../components'
import FontAwesome5Icon from "react-native-vector-icons/FontAwesome5";

const ChatScreen = ({ route, navigation }) => {
  const { item } = route.params;
  const flatListRef = useRef(null);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  // Message Data
  const [messages, setMessages] = useState([
   
  ]);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Recording Modal
  const [isRecordingModalVisible, setRecordingModalVisible] = useState(false);
  const [isSpeechToText, setIsSpeechToText] = React.useState(false);
  const [isMicActive, setMicActive] = useState(false);
  const toggleRecordingModal = () => {
    setRecordingModalVisible(!isRecordingModalVisible);
    setMicActive(!isMicActive); 
    setEllipsisHorizontalVisible(false);
    setChooseImageVisible(false);
    setChooseStickerVisible(false);
    setChooseImageActive(false);
    setChooseStickerActive(false);
    setEllipsisHorizontalActive(false);
  };
  

  const scrollToBottom = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  const [inputPaddingBottom, setInputPaddingBottom] = useState(25);
  const [inputHeight, setInputHeight] = useState(70);
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setInputHeight(50);
        setInputPaddingBottom(0);
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setInputHeight(75);
        setInputPaddingBottom(15);
      }
    );
    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);



  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
      scrollToBottom();
    });

    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
      scrollToBottom();
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  useLayoutEffect(() => {
    if (!keyboardVisible) {
      scrollToBottom(); 
    }
  }, [messages, keyboardVisible]);

  // Modal Ellipsis-horizontal
  const [isEllipsisHorizontalVisible, setEllipsisHorizontalVisible] = useState(false);
  const [isEllipsisHorizontalActive, setEllipsisHorizontalActive] = useState(false);
  const toggleelElipsisHorizontalModal = () => {
    setEllipsisHorizontalVisible(!isEllipsisHorizontalVisible);
    setEllipsisHorizontalActive(!isEllipsisHorizontalActive);
    setRecordingModalVisible(false);
    setChooseImageVisible(false);
    setChooseStickerVisible(false);
    setChooseImageActive(false);
    setChooseStickerActive(false);
    setMicActive(false);
  };


  //Modal Choose Image
  const [isChooseImageVisible, setChooseImageVisible] = useState(false);
  const [isChooseImageActive, setChooseImageActive] = useState(false);
  const toggleChooseImageModal = () => {
    setChooseImageVisible(!isChooseImageVisible);
    setChooseImageActive(!isChooseImageActive);
    setEllipsisHorizontalVisible(false);
    setRecordingModalVisible(false);
    setChooseStickerVisible(false);
    setMicActive(false);
    setChooseStickerActive(false);
    setEllipsisHorizontalActive(false);
  };

  // Checkbox Choose Image
  const [isSelectedImage, setSelectedImage] = useState([]);
  const imageData = [
    {
      id: 1,
    },
    {
      id: 2,
      name: "Image 2",
      image: "https://reactnative.dev/img/tiny_logo.png"
    },
    {
      id: 3,
      name: "Image 3",
      image: "https://picsum.photos/id/237/200/300"
    },
    {
      id: 4,
      name: "Image 4",
      image: "https://picsum.photos/200/300"
    },
    {
      id: 5,
      name: "Image 5",
      image: "https://picsum.photos/536/354"
    },
    {
      id: 6,
      name: "Image 6",
      image: "https://picsum.photos/seed/picsum/200/300"
    },
    {
      id: 7,
      name: "Image 7",
      image: "https://picsum.photos/200/300?grayscale"
    },
    {
      id: 8,
      name: "Image 8",
      image: "https://picsum.photos/200/300/?blur"
    },
    {
      id: 9,
      name: "Image 9",
      image: "https://picsum.photos/200"
    },
  ];


  // Choose Sticker Modal
  const [isChooseStickerVisible, setChooseStickerVisible] = useState(false);
  const [isChooseStickerActive, setChooseStickerActive] = useState(false);
  const toggleChooseStickerModal = () => {
    setChooseStickerVisible(!isChooseStickerVisible);
    setChooseStickerActive(!isChooseStickerActive);
    setEllipsisHorizontalVisible(false);
    setRecordingModalVisible(false);
    setChooseImageVisible(false);
    setMicActive(false);
    setEllipsisHorizontalActive(false);
    setChooseImageActive(false);
  };

  const handleTyping = (text) => {
    setNewMessage(text);

    if (!isTyping) {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 2000);
    }
  };

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.messageContainer,
        item.sender === "me" ? styles.myMessage : styles.otherMessage,
      ]}
    >
      <Text style={styles.messageText}>{item.text}</Text>
      <Text
        style={[
          styles.timeText,
          item.sender === "me" ? styles.myTime : styles.otherTime,
        ]}
      >
        {item.time}
      </Text>
    </View>
  );

  const sendMessage = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: Date.now().toString(),
        sender: "me",
        text: newMessage,
        time: "22:55",
      };
      setMessages((prevMessages) => [...prevMessages, newMsg]);
      setNewMessage("");
      setTimeout(() => {
        flatListRef.current.scrollToIndex({
          index: messages.length,
          animated: true,
        });
      }, 100);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBarIOS />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <View style={styles.headerContainer}>
          <View style={styles.headerLeftGroup}>
            <TouchableOpacity>
              <AntDesign
                name="left"
                size={20}
                color="white"
                onPress={() => navigation.goBack()}
              />
            </TouchableOpacity>

            <TouchableOpacity>
              <Text
                style={{
                  fontSize: 17,
                  color: "#fff",
                  fontWeight: "600",
                  letterSpacing: 0.25,
                }}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.headerRightGroup}>
            {/* Contain Call, Video Call and More */}
            <TouchableOpacity
            onPress={() => navigation.navigate("Calling", { item: item })}
            >
              <Feather name="phone" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity>
              <Feather name="video" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity>
              <Feather name="list" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {messages && messages.length > 0 ? (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[
              styles.chatList,
              isRecordingModalVisible && styles.shiftUp,
              isEllipsisHorizontalVisible && styles.shiftUp,
              isChooseImageVisible && styles.shiftUp,
              isChooseStickerVisible && styles.shiftUp,
            ]}
          />
        ) : (
          <View
            style={[
              styles.emptyContainer,
              isRecordingModalVisible && styles.shiftUp,
              isEllipsisHorizontalVisible && styles.shiftUp,
              isChooseImageVisible && styles.shiftUp,
              isChooseStickerVisible && styles.shiftUp,
            ]}
          >
            <View
              style={{
                width: "100%",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View style={styles.defaultMessage}>
                {/* Image Top */}
                <View style={{ width: "100%", height: 100 }}>
                  <Image source={item.coverImage} style={styles.defaultImage} />
                </View>

                {/* User Detail Bottom */}
                <View style={{ width: "100%", flexDirection: "row" }}>
                  {/* Avatar Left. OnPress = Full Profile */}
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate("OtherUserProfile", {
                        otherData: item,
                      })
                    }
                    style={{
                      width: "25%",
                      justifyContent: "flex-start",
                      alignItems: "center",
                      paddingVertical: 5,
                    }}
                  >
                    <Image
                      source={item.image}
                      style={{ width: 40, height: 40, borderRadius: 50 }}
                    />
                  </TouchableOpacity>

                  {/* User Detail Right */}
                  <View style={{ width: "65%", height: "100%" }}>
                    <Text style={styles.userName}>{item.name}</Text>
                    <Text style={styles.subMessage}>
                      Let start this conversations with great stories!
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {isTyping && (
          <Text style={styles.typingText}>
            {Platform.OS === "web"
              ? `${item.name} Đang soạn tin trên máy tính ...`
              : `${item.name} Đang soạn tin ...`}
          </Text>
        )}

        <View
          style={[
            styles.inputContainer,
            { height: inputHeight, paddingBottom: inputPaddingBottom },
            isRecordingModalVisible && styles.shiftUp,
            isEllipsisHorizontalVisible && styles.shiftUp,
            isChooseImageVisible && styles.shiftUp,
            isChooseStickerVisible && styles.shiftUp,
          ]}
        >
          {isSelectedImage.length > 0 ? ( // Nếu có ảnh đã chọn, hiển thị UI mới
            <View style={styles.selectedImageContainer}>
              <TouchableOpacity
                onPress={() => setSelectedImage([])}
                style={styles.backButton}
              >
                <AntDesign name="left" size={20} color="#666" />
              </TouchableOpacity>

              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <TouchableOpacity style={styles.hdButton}>
                  <AntDesign name="check" size={18} color="white" style={{textAlign: 'center'}}/>
                </TouchableOpacity>
                <Text style={styles.hdText}>HD</Text>
              </View>

              <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
                <Icon name="send" size={23} color="#007AFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity style={styles.iconButton}
              onPress={toggleChooseStickerModal}
              >
                <Octicons name="smiley" size={23}
                color={isChooseStickerActive ? "#0c84ff" : "#666"}
                />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="Tin nhắn"
                placeholderTextColor="#999"
                value={newMessage}
                onChangeText={handleTyping}
              />

              {newMessage.trim() === "" ? (
                <>
                  <TouchableOpacity style={styles.iconButton}>
                    <Icon
                      name="ellipsis-horizontal"
                      size={23}
                      onPress={toggleelElipsisHorizontalModal}
                      color={isEllipsisHorizontalActive ? "#0c84ff" : "#666"}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={toggleRecordingModal}
                    style={styles.iconButton}
                  >
                    <MaterialCommunityIcons
                      name="microphone-outline"
                      size={23}
                      color={isMicActive ? "#0c84ff" : "#666"}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={toggleChooseImageModal}
                  >
                    <Icon
                      name="image"
                      size={23}
                      color={isChooseImageActive ? "#0c84ff" : "#666"}
                    />
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  onPress={sendMessage}
                  style={styles.sendButton}
                >
                  <Icon name="send" size={23} color="#007AFF" />
                </TouchableOpacity>
              )}
            </>
          )}

              {/* Ellipsis-horizontal Modal */}
            {isEllipsisHorizontalVisible && (
              <TouchableWithoutFeedback
                onPress={() => setEllipsisHorizontalVisible(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.attachmentModal}>
                    <View style={styles.modalContent}>
                      <View style={styles.row}>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="location-outline" size={30} color="#FF6D6D" />
                          <Text style={styles.optionText}>Vị trí</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon
                            name="document-text-outline"
                            size={30}
                            color="#3A6BDB"
                          />
                          <Text style={styles.optionText}>Tài liệu</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="alarm-outline" size={30} color="#FC5C65" />
                          <Text style={styles.optionText}>Nhắc hẹn</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="flash-outline" size={30} color="#007AFF" />
                          <Text style={styles.optionText}>Tin nhắn nhanh</Text>
                        </TouchableOpacity>
                      </View>
                      <View style={styles.row}>
                        <TouchableOpacity style={styles.option}>
                          <Icon
                            name="swap-horizontal-outline"
                            size={30}
                            color="#32B76C"
                          />
                          <Text style={styles.optionText}>Chuyển khoản</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="card-outline" size={30} color="#3A6BDB" />
                          <Text style={styles.optionText}>Danh thiếp</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="cloud-outline" size={30} color="#4B7BEC" />
                          <Text style={styles.optionText}>Cloud của tôi</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="wallet-outline" size={30} color="#8854D0" />
                          <Text style={styles.optionText}>Gửi số tài khoản</Text>
                        </TouchableOpacity>
                      </View>
                      <View style={styles.row}>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="logo-github" size={30} color="#26de81" />
                          <Text style={styles.optionText}>@GIF</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="brush-outline" size={30} color="#FC5C65" />
                          <Text style={styles.optionText}>Vẽ hình</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="text-outline" size={30} color="#F7B731" />
                          <Text style={styles.optionText}>Kiểu chữ</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          {/* Nothing here */}
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            )}

            {/* Speech-to-text modal */}
            {isRecordingModalVisible && (
              <TouchableWithoutFeedback
                onPress={() => setRecordingModalVisible(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.recordingModal}>
                    <Text style={styles.recordingText}>Bấm hoặc giữ để ghi âm</Text>
                    <TouchableOpacity style={styles.microphoneButton}>
                      <Icon name="mic" size={50} color="#fff" />
                    </TouchableOpacity>

                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Switch
                        value={isSpeechToText}
                        onValueChange={setIsSpeechToText}
                      />
                      <Text style={styles.switchLabel}>
                        Chuyển giọng nói thành văn bản
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            )}

            {/* Choose Image Modal */}
            {isChooseImageVisible && (
              <View style={styles.modalOverlay}>
                <ScrollView
                  style={styles.imageModalContainer}
                  showsVerticalScrollIndicator={false}
                >
                  <View style={styles.imageModal}>
                    <FlatList
                      data={imageData}
                      renderItem={({ item }) => (
                        <ChooseImageItem
                          item={item}
                          selectedImages={isSelectedImage}
                          setSelectedImages={setSelectedImage}
                        />
                      )}
                      keyExtractor={(item) => item.id.toString()}
                      numColumns={3}
                      scrollEnabled={false}
                      columnWrapperStyle={{ gap: 3 }}
                      contentContainerStyle={{ padding: 1, rowGap: 3 }}
                    />
                  </View>
                </ScrollView>
              </View>
            )}

            {/* Choose Sticker Modal */}
            {isChooseStickerVisible && (
              <View style={styles.modalOverlay}>
                <View style={styles.stickerContainer}>
                  <View style={styles.stickerCategoryScroll}>
                    <View style={styles.stickerCategoryItem}>

                    </View>

                    <View style={styles.stickerCategoryItem}>

                    </View>

                    <View style={styles.stickerCategoryItem}>

                    </View>
                  </View>
                </View>
              </View>
            )}


        </View>

        

       

        <StatusBar style="auto" />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e4e8f3" },
  headerContainer: {
    width: "100%",
    height: 60,
    backgroundColor: "#008efc",
    justifyContent: "flex-end",
    padding: 10,
    alignItems: "center",
    flexDirection: "row",
  },
  headerLeftGroup: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-start",
    alignItems: "flex-end",
    padding: 5,
    width: "60%",
    height: "100%",
  },
  headerRightGroup: {
    flexDirection: "row",
    gap: 10,
    padding: 5,
    justifyContent: "space-evenly",
    alignItems: "flex-end",
    width: "40%",
    height: "100%",
  },
  chatList: { padding: 8 },
  messageContainer: {
    marginBottom: 8,  
    padding: 10,
    borderRadius: 12,
    maxWidth: "75%",
  },
  myMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#d2effd",
  },
  otherMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#fefefe",
  },
  messageText: { fontSize: 16 },
  timeText: { fontSize: 12, color: "#999", marginTop: 4, textAlign: "right" },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: '100%',
    width: '100%',
  },
  defaultMessage: {
    borderRadius: 10,
    backgroundColor: '#ffffff',
    elevation: 2,
    width: '85%',
    height: 170
  },
  defaultImage: {
    width: '100%',
    height: 100,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    marginBottom: 10,
    objectFit: 'cover',
  },
  userName: {
    fontWeight: 'bold',
    fontSize: 15,
    marginTop: 5,
    marginBottom: 2,
  },
  subMessage: {
    fontSize: 13,
    color: '#666',
  },
  selectedImageContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  backButton: {
    padding: 10,
  },
  hdButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#007AFF",
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    
  },
  hdText: {
    color: "black",
    marginLeft: 5,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    width: '100%',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 5,
    paddingHorizontal: 10,
    color: '#333',
  },
  iconButton: {
    paddingHorizontal: 10,
  },
  sendButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  myTime: {
    textAlign: "right",
  },
  otherTime: {
    textAlign: "left",
  },
  typingText: {
    fontStyle: 'italic',
    color: '#666',
    alignSelf: 'flex-start',
    borderRadius: 12,
    maxWidth: '60%',
    backgroundColor: 'transparent',
    paddingLeft: 15,
  },
  modalOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 210,
    backgroundColor: "white", 
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  attachmentModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 170,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    paddingBottom: 15,
    height: '100%',
    width: '100%',
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    width: "100%",
    height: '33%'
  },
  option: {
    width: "25%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  optionText: {
    fontSize: 12,
    width: "100%",
    textAlign: "center",
    color: "#555",
  },
  recordingModal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 170,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    
  },
  recordingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
  },
  microphoneButton: {
    width: 70,
    height: 70,
    backgroundColor: '#007AFF',
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchLabel: {
    fontSize: 14,
    color: '#666',
  },
  shiftUp: {
    marginBottom: 160,
  },
  imageModalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 170,
    backgroundColor: '#fff',
  },
  imageModal: {
    width: "100%",
    height: "100%",
    position: "relative",
    zIndex: 0,
  },
  stickerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 170,
    backgroundColor: 'cyan',
  },
  stickerCategoryScroll: {
    width: '100%',
    height: 50,
    backgroundColor: 'red',
    paddingHorizontal: 10,
    flexDirection: 'row',
    gap: 10
  },
  stickerCategoryItem: {
    width: 50,
    height: 50,
    backgroundColor: 'blue',
    borderRadius: 10
  },
});

export default ChatScreen;
