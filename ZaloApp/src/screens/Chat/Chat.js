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
  ScrollView,
  PermissionsAndroid
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import AntDesign from "react-native-vector-icons/AntDesign";
import Feather from "react-native-vector-icons/Feather";
import Entypo from "react-native-vector-icons/Entypo";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Octicons from "react-native-vector-icons/Octicons";
import {StatusBarIOS, ChooseImageItem} from '../../components'
import FontAwesome5Icon from "react-native-vector-icons/FontAwesome5";
import * as MediaLibrary from 'expo-media-library';
import AudioRecorderPlayer from "react-native-audio-recorder-player";
import { Audio } from "expo-av";
import * as Permissions from 'expo-permissions';



const audioRecorderPlayer = new AudioRecorderPlayer();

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
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioRef, setAudioRef] = useState(null);
  const [recording, setRecording] = useState(null);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0); 
  
  const formatDuration = (durationInSeconds) => {
    const minutes = Math.floor(durationInSeconds / 60);
    const seconds = durationInSeconds % 60;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const formattedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
    return `${formattedMinutes}:${formattedSeconds}`;
  };
  
  const startRecording = async () => {
    try {
      if (recording) {
        console.warn("Đang có một bản ghi âm chưa dừng, hãy thử lại!");
        await stopRecording(); 
        return;
      }

      setIsRecording(true);
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ 
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const newRecording = new Audio.Recording();
      await newRecording.prepareToRecordAsync(Audio.RECORDING_OPTIONS_PRESET_LOW_QUALITY);
      await newRecording.startAsync();
      setRecording(newRecording);
      setRecordingStartTime(Date.now());
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording) return;
  
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log("Recording stopped and stored at", uri);
      setRecording(null);

      const endTime = Date.now();
      const duration = Math.floor((endTime - recordingStartTime) / 1000);
      const formattedDuration = formatDuration(duration);
      setRecordingDuration(duration);
      setRecordingStartTime(null);
      console.log(await recording.getStatusAsync());

      console.log("Formatted Duration", formattedDuration);
  
      if (uri) {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            id: Date.now().toString(),
            sender: "me",
            type: "audio",
            uri: uri,
            time: new Date().toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            duration: formattedDuration,
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to stop recording", err);
    }
  };

  const playAudio = async (uri) => {
    try {
      if (isPlaying && audioRef) {
        await audioRef.stopAsync(); 
        setIsPlaying(false);
      } else {
        const sound = new Audio.Sound();
        await sound.loadAsync({ uri }); 
        setAudioRef(sound); 
        await sound.playAsync(); 
        setIsPlaying(true);
      }
    } catch (err) {
      console.error("Lỗi khi phát/dừng âm thanh:", err);
    }
  };

  const scrollToBottom = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  const [inputPaddingBottom, setInputPaddingBottom] = useState(0);
  const [inputHeight, setInputHeight] = useState(55);
  // useEffect(() => {
  //   const keyboardDidShowListener = Keyboard.addListener(
  //     "keyboardDidShow",
  //     () => {
  //       setInputHeight(50);
  //       setInputPaddingBottom(0);
  //     }
  //   );
  //   // const keyboardDidHideListener = Keyboard.addListener(
  //   //   "keyboardDidHide",
  //   //   () => {
  //   //     setInputHeight(75);
  //   //     setInputPaddingBottom(15);
  //   //   }
  //   // );
  //   return () => {
  //     keyboardDidHideListener.remove();
  //     keyboardDidShowListener.remove();
  //   };
  // }, []);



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
  const [imageData, setImageData] = useState([]);
  useEffect(() => {
    loadAllImages();
  }, []);


  const loadAllImages = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Bạn cần cấp quyền truy cập ảnh để tiếp tục.');
      return;
    }

    const media = await MediaLibrary.getAssetsAsync({
      mediaType: 'photo',
      first: 100, // Lấy tối đa 100 ảnh
      sortBy: MediaLibrary.SortBy.creationTime,
    });

    if (media.assets.length > 0) {
      const images = await Promise.all(
        media.assets.map(async (asset) => {
          const assetInfo = await MediaLibrary.getAssetInfoAsync(asset.id);
          return {
            id: asset.id,
            image: assetInfo.localUri || asset.uri, 
          };
        })
      );
      setImageData(images);
    }
  };
  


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
  const stickerCategories = [
    {
      id: 1,
      name: 'Niko keke',
      image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"},
      stickers: [
        {id: 1, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 2, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 3, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 4, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 5, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 6, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 7, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
        {id: 8, image: {uri: "https://scontent.fhan4-5.fna.fbcdn.net/v/t39.30808-6/329330920_664910135430846_361070041817177728_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeGWd-gOP-ywtsrbXzwnMJ0ynMcn-Yh-fQKcxyf5iH59Asst3Vzj5Od59fQhgCQsauFi3k1gcOAc9Y7kt9V1fw0q&_nc_ohc=DTqXKQLvdTsQ7kNvgHqbLXg&_nc_oc=AdgYS9fFSSMGHKm-5QLMk0nUiivqfM4BKm6Ko2x4Kkm5OCI23mfY2aRvKmuOWdBVtsc&_nc_zt=23&_nc_ht=scontent.fhan4-5.fna&_nc_gid=Aaa0a4QuLtZdMftyShzpwUP&oh=00_AYELRBWwZ0T66W-0QsN3gIqX86JlL0EV78oQ9cIXamJV8g&oe=67D06631"}},
      ]
    },
    {
      id: 2,
      name: 'Tonton Friends',
      image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"},
      stickers: [
        {id: 1, image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"}},
        {id: 2, image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"}},
        {id: 3, image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"}},
        {id: 4, image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"}},
        {id: 5, image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"}},
        {id: 6, image: {uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg"}},
      ]
    },
  ];
  // Select sticker scroll
  const [selectedCategoryId, setSelectedCategoryId] = useState(stickerCategories[0].id);
  // Select sticker item in sticker list
  const [selectedStickers, setSelectedStickers] = useState(stickerCategories[0].stickers);

  const handleTyping = (text) => {
    setNewMessage(text);

    if (!isTyping) {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 2000);
    }
  };

  const renderMessage = ({ item }) => (
    <View style={{ alignItems: "flex-end", marginVertical: 5 }}>
      {item.type === "text" ? (
        <View
          style={
            [
              styles.messageContainer,
              item.sender === "me" ? styles.myMessage : styles.otherMessage,
            ]
          }
        >
          <Text>{item.text}</Text>
          <Text
            style={{ fontSize: 12, color: "gray", alignSelf: "flex-end" }}
          >
            {item.time}
          </Text>
        </View>
      ) : (
        <View
            style={[{
              backgroundColor: "#E5F6FF",
              padding: 10,
              borderRadius: 10,
              alignItems: "center",
              maxWidth: "80%",
            },
            item.sender === "me" ? styles.myMessage : styles.otherMessage,
          ]}
        >
          <View style={{flexDirection: 'row', gap:5}}>
            <TouchableOpacity onPress={() => playAudio(item.uri)}>
              <AntDesign
                name={isPlaying ? "play" : "pause"}
                size={30}
                color="#007AFF"
              />
            </TouchableOpacity>

            <View style={{height: 50, width: 160, flexDirection: 'column'}}>
                <View style={{width: 160, height: 34}}>
                 
                </View>
                <Text>{item.duration}</Text>
            </View>

            <TouchableOpacity style={{backgroundColor: 'lime', borderRadius: 10, width: 35, height: 35, justifyContent: "center", alignItems: 'center'}}>
              <MaterialCommunityIcons name="translate" size={20}/>
            </TouchableOpacity>

          </View>  
        </View>
      )}
    </View>
  );

  const sendMessage = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: Date.now().toString(),
        sender: "me",
        type: "text",
        text: newMessage,
        time: new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),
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

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity style={styles.hdButton}>
                  <AntDesign
                    name="check"
                    size={18}
                    color="white"
                    style={{ textAlign: "center" }}
                  />
                </TouchableOpacity>
                <Text style={styles.hdText}>HD</Text>
              </View>

              <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
                <Icon name="send" size={23} color="#007AFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={toggleChooseStickerModal}
              >
                <Octicons
                  name="smiley"
                  size={23}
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
                        <Icon
                          name="location-outline"
                          size={30}
                          color="#FF6D6D"
                        />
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
                {isRecording ? (
                  <>
                   <View style={{ backgroundColor: "#fff", gap:15, borderRadius: 10, alignItems: "center", height: 290, width: '100%', justifyContent: 'flex-start', paddingVertical: 10}}>
                    <View
                      style={{
                        backgroundColor: "#E5F6FF",
                        padding: 10,
                        borderRadius: 10,
                        width: '70%',
                        height: 55,
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 20
                      }}
                    >
                      <Text>Đang ghi âm... 00:05</Text>
                    </View>
                    <View style={{ alignItems: "center" }}>
                        <Text>Thả tay để gửi</Text>
                        <Text>Vuốt sang phải để bật chế độ rảnh tay</Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: '60%'}}>
                      <TouchableOpacity>
                        <MaterialCommunityIcons name="delete-outline" size={30} color="gray" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.microphoneButton, {backgroundColor: "red"}]}
                        onPressIn={startRecording}
                        onPressOut={stopRecording}
                      >
                        <Icon name="mic" size={40} color="#fff" />
                      </TouchableOpacity>
                      <TouchableOpacity>
                        <MaterialCommunityIcons name="lock-outline" size={30} color="gray" />
                      </TouchableOpacity>
                    </View>
                    </View>
                  </>
                ) : (
                  <View style={styles.recordingModal}>
                    <Text style={styles.recordingText}>
                      Bấm hoặc giữ để ghi âm
                    </Text>
                    <TouchableOpacity
                      style={[styles.microphoneButton, {marginTop: 70}]}
                      onPressIn={startRecording}
                      onPressOut={stopRecording}
                    >
                      <Icon name="mic" size={40} color="#fff" />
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
                )}
              </View>
            </TouchableWithoutFeedback>
          )}

          {/* Choose Image Modal */}
          {isChooseImageVisible && (
            <View style={[styles.modalOverlay]}>
              <View style={[styles.imageModalContainer]}>
                <ScrollView showsVerticalScrollIndicator={false}>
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
                    columnWrapperStyle={{ gap: 5 }}
                    contentContainerStyle={{
                      padding: 1,
                      rowGap: 5,
                      flexGrow: 1,
                      width: "100%",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  />
                </ScrollView>
              </View>
            </View>
          )}

          {/* Choose Sticker Modal */}
          {isChooseStickerVisible && (
            <View style={styles.modalOverlay}>
              <View style={styles.stickerContainer}>
                <View style={styles.stickerCategoryScroll}>
                  <FlatList
                    data={stickerCategories}
                    keyExtractor={(item) => item.id.toString()}
                    horizontal
                    scrollEnabled
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingVertical: 2, gap: 15 }}
                    renderItem={({ item }) => {
                      const isSelected = item.id === selectedCategoryId;
                      return (
                        <TouchableOpacity
                          onPress={() => {
                            setSelectedCategoryId(item.id);
                            setSelectedStickers(item.stickers);
                          }}
                          style={[
                            styles.stickerCategoryItem,
                            isSelected && styles.selectedStickerCategoryItem,
                          ]}
                        >
                          <Image
                            source={item.image}
                            style={{ width: 30, height: 30, borderRadius: 5 }}
                          />
                        </TouchableOpacity>
                      );
                    }}
                  ></FlatList>
                </View>

                <>
                  <View
                    style={{
                      width: "100%",
                      height: 30,
                      paddingHorizontal: 10,
                      alignItems: "flex-start",
                      justifyContent: "flex-end",
                    }}
                  >
                    <Text>Mimi % Neko 6</Text>
                  </View>

                  <View style={styles.stickerListContainer}>
                    <FlatList
                      data={selectedStickers}
                      keyExtractor={(item) => item.id.toString()}
                      numColumns={4}
                      scrollEnabled
                      showsVerticalScrollIndicator={false}
                      renderItem={({ item }) => (
                        <TouchableOpacity style={styles.stickerItem}>
                          <Image
                            source={item.image}
                            style={styles.stickerImage}
                          />
                        </TouchableOpacity>
                      )}
                    />
                  </View>
                </>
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
  chatList: { padding: 8},
  messageContainer: {
    padding: 10,
    borderRadius: 10,
    maxWidth: "80%",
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
    paddingBottom: Platform.OS === 'ios' ? 15 : 0,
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
    zIndex: 0,
    left: 0,
    right: 0,
    top: 50,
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
    height: 290,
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
    height: 290,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    
    
  },
  recordingText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
  },
  microphoneButton: {
    width: 90,
    height: 90,
    backgroundColor: '#007AFF',
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchLabel: {
    fontSize: 14,
    color: '#666',
  },
  shiftUp: {
    marginBottom: 280,
  },
  imageModalContainer: {
    height: 290,
    backgroundColor: '#fff',
  },
  stickerContainer: {
    height: 290,
  },
  stickerCategoryScroll: {
    width: '100%',
    height: 35,
    paddingHorizontal: 10,
    flexDirection: 'row',
    gap: 10
  },
  stickerCategoryItem: {
    width: 30,
    height: 30,
    borderRadius: 10
  },
  stickerListContainer: {
    flex: 1,
    padding: 10,
    backgroundColor: 'white',
  },
  stickerItem: {
    flex: 1,
    margin: 5,
    alignItems: 'center',
  },
  stickerImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  selectedStickerCategoryItem: {
    backgroundColor: '#007AFF',
  }
});

export default ChatScreen;
