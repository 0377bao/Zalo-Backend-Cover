import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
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
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Keyboard,
  Switch,
  ScrollView,
  Alert,
  Animated,
  Easing,
  Dimensions,
  ImageBackground,
  Linking,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import AntDesign from "react-native-vector-icons/AntDesign";
import Feather from "react-native-vector-icons/Feather";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Octicons from "react-native-vector-icons/Octicons";
import {
  StatusBarIOS,
  ChooseImageItem,
  MessageReplyItem,
  ModalTransferMessage,
} from "../../components";
import * as MediaLibrary from "expo-media-library";
import { Audio, Video } from "expo-av";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import Entypo from "react-native-vector-icons/Entypo";
import * as DocumentPicker from "expo-document-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosConfig, { getListChatUserByPhone } from "../../utilities/axios";
import { useDispatch, useSelector } from "react-redux";
import { getUser } from "../../redux/slice/UserReducer";

import { useSocket } from "../../context/SocketProvider";

import {
  updateUnreadMessage,
  updateRevokedMessage,
  resetUnreadMessage,
  pinMessage,
  initListMessagePin,
  removeMessagePin,
  removeMessageChat,
  updateTimeLastReadChatItem,
  removeMemberInGroup,
  resetChatItem,
  addMemberToGroup,
  addMemberWating,
  removeConversation,
  initChatItem,
  updateBackground,
  addNewMessageInListMessageChatItem,
  addTransferMessageToOtherChat,
  updateAvatarGroup,
  updateNameGroup,
  updateMemberWhenReceiveNotify,
} from "../../redux/slice/ChatReducer";
import { PinMessageModal, ModalReplyMessage } from "../../components";
import { Ionicons } from "@expo/vector-icons";
import SimpleLineIcons from "react-native-vector-icons/SimpleLineIcons";
import { getListChatUser } from "../../configs";
import axios from "axios";
import { BASE_URL } from "../../utilities/axios";

const ChatScreen = ({ route, navigation }) => {
  // const { member = null } = route.params;
  const member = null;
  const item = useSelector((state) => state.chatSlice.chatItem);
  const chatList = useSelector((state) => state.chatSlice.chatList);
  
  const flatListRef = useRef(null);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState(
  [...(item?.listMessage || [])].reverse()
  );
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  //const [backgroundChat, setBackgroundChat] = useState(item.background);

  // handle call video
  const pc = useRef();
  const callUser = (remoteSocketId, user) => {
    socket.emit("offer", { offer, toUser: remoteSocketId, fromUser: user });
  };

  const [option, setOption] = useState({
    isMicActive: false,
    isChooseStickerActive: false,
    isChooseImageActive: false,
    isEllipsisHorizontalActive: false,
  });

  const scrollToBottom = () => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  // Lấy dữ liệu người dùng từ Redux
  const dispatch = useDispatch();
  const user = useSelector((state) => state.userSlice.value);
  // console.log("User:", user);
  const [userParsed, setUserParsed] = useState(null);
  let accessToken = null;
  // Lấy dữ liệu người dùng từ AsyncStorage
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userData = await AsyncStorage.getItem("userCurrent");

        if (userData) {
          const parsedUserData = JSON.parse(userData);
          //console.log("Parsed user data:", parsedUserData);
          accessToken = parsedUserData.accessToken;
          // Dispatch action to set user data in Redux store
          setUserParsed(parsedUserData);
          //dispatch(getUser(parsedUserData));
        } else {
          console.log("No user data found in AsyncStorage.");
        }
      } catch (error) {
        console.error("Error fetching user data from AsyncStorage:", error);
      }
    };
    fetchUserData();

    // update time last read
    return () => {
      socket.emit("update time last read", {
        userID: user.userID,
        chatID: item.chatID,
        phoneSender: user.phone,
        timeLastRead: new Date().toISOString(),
        token: accessToken,
      });
      socket.on(
        "update time last read successfully",
        ({ chatID, phoneSender, userEffectChat }) => {
          dispatch(
            updateTimeLastReadChatItem({
              chatID: chatID,
              timeLastRead: userEffectChat.timeLastRead,
            })
          );
          console.log("update time last read success");
        }
      );
      socket.off("update time last read");
      socket.off("update time last read successfully");
    };
  }, []);

  // Format time
  const formatUTC7 = (time) => {
    const temp = new Date(time)
      .toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
      .split(",")[0];
    const [hour, minutes, second] = temp.split(":").map(Number);
    return `${hour}:${minutes > 10 ? minutes : "00"}`;
  };

  // init socket
  const socket = useSocket();

  const handleUpdateMemberWhenNotify = (notify) => {
    const messageOne = "đã thêm";
    const messageTwo = "đã xóa";
    const messageThree = "đã phê duyệt";

    if (
      notify.includes(messageOne) ||
      notify.includes(messageTwo) ||
      notify.includes(messageThree)
    ) {
      (async () => {
        try {
          const res = await axiosConfig().get(
            `/chat-service/api/chat/get-group-chat/${user.phone}`
          );
          if (res.data.status == "OK") {
            const chatFind = res.data.listChat.find(
              (i) => i.chatID == item.chatID
            );

            if (chatFind != null) {
              dispatch(
                updateMemberWhenReceiveNotify({
                  chatId: chatFind.chatID,
                  members: chatFind.member,
                })
              );
            }
          }
        } catch (err) {
          console.log(err);
        }
      })();
    }
  };

  const handleUpdateNewMessage = async (message) => {
    console.log(`📩 Nhận message từ socket bên trong trang chat:`, message);

    if (message.chatID === item.chatID) {
      setMessages((prevMessages) =>
        !prevMessages.find((item) => item.messageID == message.messageID)
          ? [
              ...prevMessages,
              {
                ...message,
                autoUnread: false,
                isMessageRevoke: false,
                isPinned: false,
              },
            ]
          : prevMessages
      );

      dispatch(
        addNewMessageInListMessageChatItem({
          ...message,
          isMessageRevoke: false,
          isPinned: false,
        })
      );

      if (message.type == "notify") {
        handleUpdateMemberWhenNotify(message.content);
      }
    } else {
      console.log("----Vào up messgae-----");
      if (user.phone != message.phoneSender.phone) {
        dispatch(
          updateUnreadMessage({
            ...message,
            isMessageRevoke: false,
            isPinned: false,
          })
        );
      } else {
        console.log("----Vào up messgae 1-----");
        dispatch(
          addTransferMessageToOtherChat({
            ...message,
            isMessageRevoke: false,
            isPinned: false,
          })
        );
      }
    }
  };

  const handleListenUnPinMessage = ({ messageNotifyPin, messageUnPin }) => {
    console.log("Vào");
    if (
      !messages.find(
        (item) =>
          item.messageID == messageNotifyPin.messageID &&
          item.type == messageNotifyPin.type
      )
    ) {
      setMessages((prev) => [...prev, messageNotifyPin]);
      dispatch(
        addNewMessageInListMessageChatItem({
          ...messageNotifyPin,
          isMessageRevoke: false,
          isPinned: false,
        })
      );
    }

    if (user.phone != messageNotifyPin.phoneSender.phone) {
      dispatch(
        removeMessagePin({
          messId: messageUnPin.messageID,
          chatId: messageUnPin.chatID,
        })
      );
    }
  };

  const handleListenPinMessage = ({ messageNotifyPin, messagePin }) => {
    if (
      !messages.find(
        (item) =>
          item.messageID == messageNotifyPin.messageID &&
          item.type == messageNotifyPin.type
      )
    ) {
      setMessages((prev) => [...prev, messageNotifyPin]);
      dispatch(
        addNewMessageInListMessageChatItem({
          ...messageNotifyPin,
          isMessageRevoke: false,
          isPinned: false,
        })
      );
    }

    if (user.phone != messageNotifyPin.phoneSender.phone) {
      dispatch(
        pinMessage({
          chatId: messagePin.chatID,
          messId: messagePin.messageID,
        })
      );
    }
  };

  const handleListenUpdateBackground = ({ chat }) => {
    dispatch(
      updateBackground({ chatID: chat.chatID, background: chat.background })
    );
  };

  const handleListenRemoveMemberFromGroup = async ({ chat, phoneSender }) => {
    // await getListChatUser(user.phone, dispatch);
    dispatch(
      removeMemberInGroup({
        chatID: chat.chatID,
        phoneRemove: phoneSender.phone,
      })
    );
    dispatch(removeConversation({ chatID: chat.chatID }));
    navigation.navigate("Tab");
  };

  const handleListenApprovedMemberToChat = ({ chat, phoneSender }) => {
    dispatch(
      addMemberToGroup({ chatID: chat.chatID, phoneMemberAdd: phoneSender })
    );
  };

  const handleListenAddMemberWaiting = ({ chat, userAdd }) => {
    dispatch(addMemberWating({ chatID: chat.chatID, phoneMemberAdd: userAdd }));
  };

  const handleListenLeaveTheChat = async ({ chatID }) => {
    console.log("👋 Bạn đã rời khỏi nhóm:", chatID);
    await getListChatUser(user.phone, dispatch);
  };

  const handleListenDeleteChat = ({ chat }) => {
    if (chat.phoneLeader != user.phone)
      dispatch(removeConversation({ chatID: chat.chatID }));
    navigation.navigate("Tab");
  };

  const handleListenUpdateAvatarGroup = ({ chat }) => {
    dispatch(updateAvatarGroup({ chatId: chat.chatID, avatar: chat.avatar }));
  };

  const handleListenUpdateNameGroup = ({ chat }) => {
    dispatch(updateNameGroup({ chatId: chat.chatID, nameChat: chat.nameChat }));
  };
  // Lắng nghe tin nhắn đến từ socket server
  useFocusEffect(
    useCallback(() => {
      socket.on("There's an incoming message", handleUpdateNewMessage);

      socket.on("Message has been unpinned", handleListenUnPinMessage);

      socket.on("Has message been pined", handleListenPinMessage);

      socket.on(
        "background chat has been updated",
        handleListenUpdateBackground
      );

      socket.on(
        "you have been removed from the group",
        handleListenRemoveMemberFromGroup
      );

      socket.on(
        "you have been approved into the chat group",
        handleListenApprovedMemberToChat
      );

      socket.on(
        "There are member waiting to be approval",
        handleListenAddMemberWaiting
      );

      socket.on("leave the chat", handleListenLeaveTheChat);

      socket.on("chat has been deleted", handleListenDeleteChat);

      socket.on("avatar has been updated", handleListenUpdateAvatarGroup);

      socket.on("name chat has been updated", handleListenUpdateNameGroup);

      return () => {
        socket.off("There's an incoming message", handleUpdateNewMessage);
        socket.off("Message has been unpinned", handleListenUnPinMessage);
        socket.off("Has message been pined", handleListenPinMessage);
        socket.off(
          "background chat has been updated",
          handleListenUpdateBackground
        );
        socket.off(
          "you have been removed from the group",
          handleListenRemoveMemberFromGroup
        );
        socket.off(
          "There are member waiting to be approval",
          handleListenAddMemberWaiting
        );
        socket.off("leave the chat", handleListenLeaveTheChat);
        socket.off("chat has been deleted", handleListenDeleteChat);
        socket.off("avatar has been updated", handleListenUpdateAvatarGroup);

        socket.off("name chat has been updated", handleListenUpdateNameGroup);
      };
    }, [])
  );

  // Khi màn hình Chat được focus, reset unread của chatID hiện tại
  useEffect(() => {
    return () => {
      dispatch(resetUnreadMessage(item.chatID));
      dispatch(resetChatItem());
    };
  }, []);

  // 4. Hàm gửi mọi loại tin nhắn
  const sendMessageViaSocket = (messageContent) => {
    const timeNow = new Date().toISOString();
    console.log("message content", messageContent);

    const messagePayload = {
      userID: user.userID,
      time: timeNow,
      chatID: item.chatID,
      content: messageContent.text,
      phoneSender: user.phone,
      type: messageContent?.type || "text",
      token: userParsed.accessToken,
      replyMessageID: messageReply != null ? messageReply.messageID : "",
    };

    if (socket && socket.connected) {
      socket.emit("sent message", messagePayload);
      // (async () => {
      //   await getListChatUser(user.phone, dispatch);
      // })();
    } else {
      console.log("⚠️ Socket chưa kết nối");
    }
  };

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setKeyboardVisible(true);
        scrollToBottom();
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setKeyboardVisible(false);
        scrollToBottom();
      }
    );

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

  const handleTyping = (text) => {
    setNewMessage(text);

    // if (!isTyping) {
    //   setIsTyping(true);
    //   setTimeout(() => setIsTyping(false), 2000);
    // }
  };

  // xử lý chuyển tiếp tin nhắn
  const [showModalTransferMessage, setShowModalTransferMessage] =
    useState(false);

  const handleTransferMessage = () => {};

  // xử lý xoá tin nhắn
  const handleDeleteMessage = () => {
    socket.emit("remove message", {
      userID: user.userID,
      chatID: selectedMessage.chatID,
      phoneSender: user.phone,
      messageID: selectedMessage.messageID,
      token: userParsed?.accessToken,
    });
    socket.on("remove message fail", async (err) => {
      if (err) {
        try {
          const res = await axiosConfig(parsedUserData.refreshToken).get(
            "user-service/api/account/refreshToken"
          );
          if (res.data.status == "OK") {
            socket.emit("remove message", {
              userID: user.userID,
              chatID: selectedMessage.chatID,
              phoneSender: user.phone,
              messageID: selectedMessage.messageID,
              token: userParsed?.accessToken,
            });
            // lưu lại access token mới cho user
            const userJson = await AsyncStorage.getItem("userCurrent");
            const user = JSON.parse(userJson);
            const updateUser = {
              ...user,
              accessToken: res.data.accessToken,
              refreshToken: res.data.refreshToken,
            };
            await AsyncStorage.setItem(
              "userCurrent",
              JSON.stringify(updateUser)
            );
          }
        } catch (err) {
          console.log(err.response);
        }
      }
    });
    dispatch(
      removeMessageChat({
        chatId: selectedMessage.chatID,
        messId: selectedMessage.messageID,
        phoneRemove: user.phone,
      })
    );
    const updateMessage = messages.map((item) =>
      item.messageID == selectedMessage.messageID
        ? {
            ...item,
            phoneMemberDelete: [item.phoneMemberDelete, user.phone],
          }
        : item
    );
    setMessages(updateMessage);
    closePopup();
  };

  // xử lý unpinned message
  const handleRemovePinMessage = (messageItem) => {
    socket.emit("un pin message", {
      userID: user.userID,
      chatID: messageItem.chatID,
      phoneSender: user.phone,
      messageID: messageItem.messageID,
      token: userParsed?.accessToken,
    });
    socket.on("unpin message fail", async (err) => {
      if (err) {
        try {
          const res = await axiosConfig(parsedUserData.refreshToken).get(
            "user-service/api/account/refreshToken"
          );
          if (res.data.status == "OK") {
            socket.emit("un pin message", {
              userID: user.userID,
              chatID: selectedMessage.chatID,
              phoneSender: user.phone,
              messageID: selectedMessage.messageID,
              token: res.data.accessToken,
            });
            // lưu lại access token mới cho user
            const userJson = await AsyncStorage.getItem("userCurrent");
            const user = JSON.parse(userJson);
            const updateUser = {
              ...user,
              accessToken: res.data.accessToken,
              refreshToken: res.data.refreshToken,
            };
            await AsyncStorage.setItem(
              "userCurrent",
              JSON.stringify(updateUser)
            );
          }
        } catch (err) {
          console.log(err.response);
        }
      }
    });
    dispatch(
      removeMessagePin({
        messId: messageItem.messageID,
        chatId: messageItem.chatID,
      })
    );
    closePopup();
  };

  // xử lý pin tin nhắn (it's me)
  const handlePinMessage = () => {
    if (arrMessagePinRedux.length == 3) {
      Alert.alert(
        "Thông báo",
        "Đã vượt quá số lượng ghim tin nhắn, vui lòng gỡ bớt!"
      );
      return;
    } else {
      if (
        arrMessagePinRedux.find(
          (item) => item.messageID == selectedMessage.messageID
        )
      ) {
        Alert.alert("Thông báo", "Tin nhắn đã được ghim");
        return;
      } else {
        socket.emit("pin message", {
          userID: user.userID,
          chatID: selectedMessage.chatID,
          phoneSender: user.phone,
          messageID: selectedMessage.messageID,
          token: userParsed?.accessToken,
        });
        socket.on("pin message fail", async (err) => {
          if (err) {
            try {
              const res = await axiosConfig(parsedUserData.refreshToken).get(
                "user-service/api/account/refreshToken"
              );
              if (res.data.status == "OK") {
                socket.emit("pin message", {
                  userID: user.userID,
                  chatID: selectedMessage.chatID,
                  phoneSender: user.phone,
                  messageID: selectedMessage.messageID,
                  token: res.data.accessToken,
                });
                // lưu lại access token mới cho user
                const userJson = await AsyncStorage.getItem("userCurrent");
                const user = JSON.parse(userJson);
                const updateUser = {
                  ...user,
                  accessToken: res.data.accessToken,
                  refreshToken: res.data.refreshToken,
                };
                await AsyncStorage.setItem(
                  "userCurrent",
                  JSON.stringify(updateUser)
                );
              }
            } catch (err) {
              console.log(err.response);
            }
          }
        });

        dispatch(
          pinMessage({
            chatId: selectedMessage.chatID,
            messId: selectedMessage.messageID,
          })
        );
        closePopup();
      }
    }
  };

  // xử lý reply tin nhắn
  const handleReplyMessage = () => {
    sendMessageViaSocket({ text: newMessage });
    setMessageReply(null);
    setNewMessage("");
    setShowPopupReplyMessage(false);
  };

  const openPopupReply = () => {
    setMessageReply(selectedMessage);
    setShowPopupReplyMessage(true);
    closePopup();
  };

  const [showPopupReplyMessage, setShowPopupReplyMessage] = useState(false);
  const [messageReply, setMessageReply] = useState(null);
  const [messageTransfer, setMessageTransfer] = useState(null);

  const [showPinModal, setShowPinModal] = useState(false);
  const arrMessagePinRedux = useSelector(
    (state) => state.chatSlice.listMessagePin
  );

  useEffect(() => {
    // load tin nhắn được ghim
    if (arrMessagePinRedux.length == 0) {
      if (messages.length > 0) {
        const messagePin = messages.filter((item) => item.isPinned == true);
        dispatch(initListMessagePin(messagePin.slice(0, 3)));
      }
    }
  }, []);

  const handleCloseModal = () => {
    setShowPinModal(false);
  };

  const handleOpenModalPinMessage = () => {
    setShowPinModal(true);
  };

  // Recording Modal ------------------------------------------------------------------
  const [isRecordingModalVisible, setRecordingModalVisible] = useState(false);
  const [isSpeechToText, setIsSpeechToText] = React.useState(false);
  const toggleRecordingModal = () => {
    setRecordingModalVisible(!isRecordingModalVisible);
    setEllipsisHorizontalVisible(false);
    setChooseImageVisible(false);
    setChooseStickerVisible(false);
    setOption((prev) => {
      return {
        ...prev,
        isMicActive: !prev.isMicActive,
        isChooseStickerActive: false,
        isChooseImageActive: false,
        isEllipsisHorizontalActive: false,
      };
    });
    Keyboard.dismiss();
  };
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recording, setRecording] = useState(null);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playingMessageId, setPlayingMessageId] = useState(null);
  const recordingIntervalRef = useRef(null);
  const [listRecording, setListRecording] = useState([]);

  const formatDuration = (durationInSeconds) => {
    const minutes = Math.floor(durationInSeconds / 60);
    const seconds = durationInSeconds % 60;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const formattedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
    return `${formattedMinutes}:${formattedSeconds}`;
  };
  const getPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    console.log("Microphone permission status:", status);
    if (status !== "granted") {
      console.error("Permission to access microphone was denied");
      return false;
    }
    return true;
  };
  const startRecording = async () => {
    try {
      if (!(await getPermissions())) {
        return;
      }

      if (recording) {
        console.warn("Đang có một bản ghi âm chưa dừng, hãy thử lại!");
        await stopRecording();
        return;
      }

      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }

      setIsRecording(true);
      setRecordingDuration(0);

      recordingIntervalRef.current = setInterval(() => {
        setRecordingDuration((prevTime) => prevTime + 1);
      }, 1000);

      const newRecording = new Audio.Recording();

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      await newRecording.prepareToRecordAsync({
        android: {
          extension: ".m4a",
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 64000,
        },
        ios: {
          extension: ".m4a",
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_MPEG_4,
          audioQuality: Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 64000,
          audioEncoder: Audio.RECORDING_OPTION_IOS_AUDIO_ENCODER_AAC,
        },
      });
      await newRecording.startAsync();
      setRecording(newRecording);
      setRecordingStartTime(Date.now());
      console.log("Recording started");
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const handleSendRecording = (url) => {
    const formData = new FormData();
    formData.append("file", {
      uri: url,
      name: Platform.OS == "ios" ? "audio.m4a" : "audio.3gp",
      type: Platform.OS == "ios" ? "file/m4a" : "file/3gp",
    });

    (async () => {
      try {
        const res = await axios.post(
          `${BASE_URL}/storage-service/api/file/post-file`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        if (res.data.status == "OK") {
          sendMessageViaSocket({
            type: "audio",
            text: res.data.fileUrl,
          });
        }
      } catch (err) {
        console.log(err);
      }
    })();
  };

  const stopRecording = async () => {
    try {
      if (recording) {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        console.log("Recording stopped and stored at", uri);
        setIsRecording(false);

        if (recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current);
          recordingIntervalRef.current = null;
        }
        setRecordingDuration(0);
        setRecording(null);

        const endTime = Date.now();
        const duration = Math.floor((endTime - recordingStartTime) / 1000);
        const formattedDuration = formatDuration(duration);
        setRecordingDuration(duration);
        setRecordingStartTime(null);

        console.log("Formatted Duration", formattedDuration);

        if (uri) {
          const { sound: newSound } = await Audio.Sound.createAsync(
            { uri: uri },
            { shouldPlay: false }
          );
          setListRecording((prev) => [
            ...prev,
            { messageId: uri, soundItem: newSound },
          ]);

          handleSendRecording(uri);
        }
      }
    } catch (err) {
      console.error("Failed to stop recording", err);
    }
  };
  const playAudio = async (uri, messageId) => {
    try {
      // if (audioRef) {
      //   await audioRef.stopAsync();
      //   await audioRef.unloadAsync();
      //   setAudioRef(null);
      //   setIsPlaying(false);
      //   setPlayingMessageId(null);
      // }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
      // console.log("message id: ", messageId);
      // //console.log(listRecording)
      // const soundChoosed = listRecording.find(
      //   (item) => item.messageId === messageId
      // );
      // console.log("Sound Choosed:", soundChoosed);

      // if (soundChoosed) {
      //   await soundChoosed.soundItem.setVolumeAsync(1.0);
      //   await soundChoosed.soundItem.replayAsync();
      //   setIsPlaying(true);
      //   setPlayingMessageId(messageId);

      //   soundChoosed.soundItem.setOnPlaybackStatusUpdate((status) => {
      //     //console.log("Playback status update:", status);
      //     if (status.didJustFinish) {
      //       setIsPlaying(false);
      //       //setAudioRef(null);
      //       setPlayingMessageId(null);
      //     }
      //   });
      // }
      if (isPlaying == true) {
        Alert.alert(
          "Thông báo",
          "Hiện tại có audio khác đang mở. Vui lòng thử lại sau khi audio đang phát kết thúc!"
        );
      } else {
        setIsPlaying(true);
        setPlayingMessageId(messageId);
        const soundCurrent = new Audio.Sound();
        await soundCurrent.loadAsync({ uri: uri }, { shouldPlay: true });

        // theo dõi trạng thái
        soundCurrent.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            setIsPlaying(false);
            setPlayingMessageId("");
            (async () => {
              await soundCurrent.unloadAsync();
            })();
          }
        });
      }
    } catch (err) {
      console.error("Lỗi khi phát/dừng âm thanh:", err);
    }
  };
  // ------------------------------------------------------------------

  // Modal Ellipsis-horizontal ---------------------------------------------------
  const [isEllipsisHorizontalVisible, setEllipsisHorizontalVisible] =
    useState(false);
  const toggleelElipsisHorizontalModal = () => {
    setEllipsisHorizontalVisible(!isEllipsisHorizontalVisible);
    setRecordingModalVisible(false);
    setChooseImageVisible(false);
    setChooseStickerVisible(false);
    setOption((prev) => {
      return {
        ...prev,
        isMicActive: false,
        isChooseStickerActive: false,
        isChooseImageActive: false,
        isEllipsisHorizontalActive: !prev.isEllipsisHorizontalActive,
      };
    });
    Keyboard.dismiss();
  };
  // ------------------------------------------------------------------

  // Modal Choose Image ---------------------------------------------------
  const [isChooseImageVisible, setChooseImageVisible] = useState(false);
  const [isChooseImageActive, setChooseImageActive] = useState(false);
  const toggleChooseImageModal = () => {
    setChooseImageVisible(!isChooseImageVisible);
    setChooseImageActive(!isChooseImageActive);
    setEllipsisHorizontalVisible(false);
    setRecordingModalVisible(false);
    setChooseStickerVisible(false);
    setOption((prev) => {
      return {
        ...prev,
        isMicActive: false,
        isChooseStickerActive: false,
        isChooseImageActive: !prev.isChooseImageActive,
        isEllipsisHorizontalActive: false,
      };
    });
    Keyboard.dismiss();
  };

  // Checkbox Choose Image
  const [isSelectedImage, setSelectedImage] = useState([]);
  const [imageData, setImageData] = useState([]);
  // Preview image
  const [isPreviewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  // Preview video
  const [previewVideo, setPreviewVideo] = useState(null);
  const [isVideoPreviewVisible, setVideoPreviewVisible] = useState(false);
  // Thêm chức năng xem ảnh nhóm, vuốt qua lại
  const [groupPreviewVisible, setGroupPreviewVisible] = useState(false);
  const [groupPreviewImages, setGroupPreviewImages] = useState([]);
  const [groupPreviewIndex, setGroupPreviewIndex] = useState(0);

  // Tự động load image khi bật modal chọn ảnh
  useEffect(() => {
    if (isChooseImageVisible) {
      loadAllImages();
    }
  }, [isChooseImageVisible]);

  const loadAllImages = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== "granted") {
      alert("Bạn cần cấp quyền truy cập ảnh & video để tiếp tục.");
      return;
    }

    const media = await MediaLibrary.getAssetsAsync({
      mediaType: ["photo", "video"],
      first: 21,
      sortBy: MediaLibrary.SortBy.creationTime,
    });

    const files = await Promise.all(
      media.assets.map(async (asset) => {
        try {
          const assetInfo = await MediaLibrary.getAssetInfoAsync(asset.id);
          let uri = assetInfo.localUri;

          if (!uri || !uri.startsWith("file://")) {
            const assetExport = await MediaLibrary.createAssetAsync(asset.uri);
            uri = assetExport.uri;
          }

          // ✅ Copy video về thư mục app để đảm bảo quyền truy cập
          let usableUri = uri;
          if (asset.mediaType === "video") {
            const fileName = uri.split("/").pop();
            const targetUri = FileSystem.documentDirectory + fileName;
            await FileSystem.copyAsync({
              from: uri,
              to: targetUri,
            });
            usableUri = targetUri;
          }

          return {
            id: asset.id,
            uri: usableUri,
            image: usableUri,
            type: asset.mediaType,
            duration: asset.duration || 0,
          };
        } catch (err) {
          console.error("❌ Lỗi khi xử lý media:", err);
          return null;
        }
      })
    );

    const filtered = files.filter((item) => item && item.uri);
    console.log("✅ Loaded media:", filtered);
    setImageData(filtered);
  };

  const sendSelectedImages = () => {
    // isSelectedImage.forEach((media) => {
    //   console.log(`[Selected] ${media.type}: ${media.uri}`);
    // });
    if (isSelectedImage.length === 1) {
      const item = isSelectedImage[0];
      const type = item.type === "photo" ? "image" : "video";

      const formData = new FormData();
      formData.append("image", {
        uri: item.image,
        name: "photo.jpg",
        type: "image/jpg",
      });

      (async () => {
        try {
          const res = await axios.post(
            `${BASE_URL}/storage-service/api/image/post-image`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }
          );
          if (res.data.status == "OK") {
            sendMessageViaSocket({
              type: type,
              text: res.data.imageUrl,
            });
          }
        } catch (err) {
          console.log("Send photo failed", err);
        }
      })();

      // sendMessageViaSocket({
      //   type,
      //   imageUri: type === "image" ? item.uri : undefined,
      //   uri: type === "video" ? item.uri : undefined,
      //   duration: item.duration || 0,
      // });
    } else if (isSelectedImage.length > 1) {
      const mediaList = isSelectedImage.map((item) => ({
        uri: item.uri,
        type: item.type,
        duration: item.duration || 0,
      }));
      sendMessageViaSocket({
        type: "groupMedia",
        mediaList,
      });
    }
    setSelectedImage([]);
  };

  // Modal xem ảnh
  const viewImage = (imageObj) => {
    setPreviewImage(imageObj);
    setPreviewVisible(true);
  };

  // Tính toán thời gian lúc gửi
  const calculateTimeSent = (timestamp) => {
    const now = new Date();
    const sentTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - sentTime) / (1000 * 60));
    return diffInMinutes === 0 ? "Vừa xong" : `${diffInMinutes} phút trước`;
  };
  // Download image
  const handleDownloadImage = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Cần quyền truy cập thư viện ảnh để tải ảnh.");
        return;
      }

      const imageUri = previewImage.imageUri;
      console.log("Đang xử lý ảnh:", imageUri);

      if (!imageUri || typeof imageUri !== "string") {
        alert("Đường dẫn ảnh không hợp lệ.");
        return;
      }

      if (imageUri.startsWith("file://")) {
        // Ảnh đã là local, chỉ cần lưu thẳng vào thư viện
        await MediaLibrary.createAssetAsync(imageUri);
        alert("Đã lưu ảnh vào thư viện!");
      } else {
        // Ảnh là online URL, cần tải về trước
        const fileUri = FileSystem.documentDirectory + "downloaded.jpg";

        const downloadResumable = FileSystem.createDownloadResumable(
          imageUri,
          fileUri
        );

        const { uri } = await downloadResumable.downloadAsync();

        if (uri) {
          await MediaLibrary.createAssetAsync(uri);
          alert("Đã lưu ảnh vào thư viện!");
        } else {
          alert("Tải ảnh thất bại.");
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải ảnh:", error);
      alert("Tải ảnh thất bại.");
    }
  };
  // Download video
  const handleDownloadVideo = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Bạn cần cấp quyền truy cập thư viện để lưu video.");
        return;
      }

      const videoUri = previewVideo.uri;
      console.log("🔻 Đang tải video:", videoUri);

      if (!videoUri || typeof videoUri !== "string") {
        alert("Video không hợp lệ.");
        return;
      }

      let localUri = videoUri;

      // Nếu URI không nằm trong app storage, tải về
      if (!videoUri.startsWith(FileSystem.documentDirectory)) {
        const fileName = videoUri.split("/").pop();
        const downloadPath = FileSystem.documentDirectory + fileName;

        const downloadResumable = FileSystem.createDownloadResumable(
          videoUri,
          downloadPath
        );

        const { uri } = await downloadResumable.downloadAsync();
        if (!uri) throw new Error("Tải video thất bại.");

        localUri = uri;
      }

      await MediaLibrary.createAssetAsync(localUri);
      alert("🎉 Đã lưu video vào thư viện!");
    } catch (err) {
      console.error("❌ Lỗi tải video:", err);
      alert("Tải video thất bại.");
    }
  };

  // Trường hợp gửi nhiều video, lướt sang video khác nếu thêm ref sẽ không còn lỗi không phát được video thứ 2 trở đi
  const videoRefs = useRef({});
  // Theo dõi index hiện tại bằng onViewableItemsChanged
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const current = viewableItems[0].index;
      setGroupPreviewIndex(current);
    }
  }).current;
  // Dừng tất cả video đang phát khác khi chuyển index
  useEffect(() => {
    const stopOtherVideos = async () => {
      for (const key in videoRefs.current) {
        const ref = videoRefs.current[key];
        if (ref && Number(key) !== groupPreviewIndex) {
          try {
            const status = await ref.getStatusAsync();
            if (status.isLoaded && status.isPlaying) {
              await ref.pauseAsync();
              await ref.setPositionAsync(0); // reset về đầu video
            }
          } catch (e) {
            // console.warn("❌ Lỗi khi dừng video khác:", e);
            // Vẫn gặp, nhưng không crash nên bỏ qua lỗi này
          }
        }
      }
    };
    stopOtherVideos();
  }, [groupPreviewIndex]);

  // ------------------------------------------------------------------
  // Choose Sticker Modal
  const [isChooseStickerVisible, setChooseStickerVisible] = useState(false);
  const toggleChooseStickerModal = () => {
    setChooseStickerVisible(!isChooseStickerVisible);
    setEllipsisHorizontalVisible(false);
    setRecordingModalVisible(false);
    setChooseImageVisible(false);
    setOption((prev) => {
      return {
        ...prev,
        isMicActive: false,
        isChooseStickerActive: !prev.isChooseStickerActive,
        isChooseImageActive: false,
        isEllipsisHorizontalActive: false,
      };
    });
    Keyboard.dismiss();
  };

  const stickerCategories = [
    {
      id: 1,
      name: "Nhà Tonton",
      image: {
        uri: "https://i.pinimg.com/736x/38/e8/d2/38e8d299e1c2995cc810072a42dda757.jpg",
      },
      stickers: [
        {
          id: 1,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 2,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 3,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 4,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 5,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 6,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 7,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 8,
          image: {
            uri: "https://i.pinimg.com/originals/7e/85/83/7e85839c9f701134f1213debb1d92e25.gif",
          },
        },
        {
          id: 9,
          image: {
            uri: "https://gifdb.com/images/thumbnail/calm-tonton-friends-thinking-3rrk8frj4oj0j48r.gif",
          },
        },
        {
          id: 10,
          image: {
            uri: "https://gifdb.com/images/thumbnail/calm-tonton-friends-thinking-3rrk8frj4oj0j48r.gif",
          },
        },
        {
          id: 11,
          image: {
            uri: "https://gifdb.com/images/thumbnail/calm-tonton-friends-thinking-3rrk8frj4oj0j48r.gif",
          },
        },
        {
          id: 12,
          image: {
            uri: "https://gifdb.com/images/thumbnail/calm-tonton-friends-thinking-3rrk8frj4oj0j48r.gif",
          },
        },
      ],
    },
    {
      id: 2,
      name: "Mèo nào cắn mỉu nào",
      image: {
        uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
      },
      stickers: [
        {
          id: 1,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 2,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 3,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 4,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 5,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 6,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 7,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
        {
          id: 8,
          image: {
            uri: "https://i.pinimg.com/736x/4e/66/f8/4e66f8eea355d5c51c7798da94e9f468.jpg",
          },
        },
      ],
    },
  ];

  const [selectedCategoryId, setSelectedCategoryId] = useState(
    stickerCategories[0].id
  );
  const [selectedCategoryName, setSelectedCategoryName] = useState(
    stickerCategories[0]?.name || ""
  );
  const [selectedStickers, setSelectedStickers] = useState(
    stickerCategories[0].stickers
  );

  const handleCategoryPress = (category) => {
    setSelectedCategoryId(category.id);
    setSelectedCategoryName(category.name);
    // Làm mới danh sách sticker
    const categoryStickers = [...category.stickers];
    setSelectedStickers(categoryStickers);
  };

  const sentSticker = (item) => {
    console.log(item);
    sendMessageViaSocket({
      type: "image",
      text: item.image.uri,
    });
  };
  // ------------------------------------------------------------------
  // Choose Document model
  const getFileTypeIcon = (mimeType) => {
    if (mimeType.includes("application/pdf")) {
      return "file-pdf";
    } else if (
      mimeType.includes(
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) ||
      mimeType.includes("application/msword")
    ) {
      return "file-word";
    } else if (
      mimeType.includes(
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      ) ||
      mimeType.includes("application/vnd.ms-excel")
    ) {
      return "file-excel";
    } else {
      return "file";
    }
  };
  const openDocumentPicker = async () => {
    console.log("Document Picker Started");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });

      console.log("Document Picker Result:", result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        console.log("Document selected:", file);

        const formData = new FormData();
        console.log(file);
        formData.append("file", {
          uri: result.assets[0].uri,
          name: result.assets[0].name,
          type: "file/.pdf",
        });

        Alert.alert(
          "Gửi tài liệu",
          `Bạn có muốn gửi tài liệu "${file.name}" không?`,
          [
            {
              text: "Hủy",
              style: "cancel",
            },
            {
              text: "Gửi",
              onPress: () => {
                (async () => {
                  try {
                    const res = await axios.post(
                      `${BASE_URL}/storage-service/api/file/post-file`,
                      formData,
                      {
                        headers: {
                          "Content-Type": "multipart/form-data",
                        },
                      }
                    );
                    if (res.data.status == "OK") {
                      sendMessageViaSocket({
                        type: "file",
                        text: res.data.fileUrl,
                      });
                    }
                  } catch (err) {
                    console.log("Send file failed", err);
                  }
                })();
              },
            },
          ]
        );
      }
    } catch (error) {
      if (DocumentPicker.isCancel(error)) {
        console.log("User canceled document picker");
      } else {
        console.error("Error picking document:", error);
      }
    }
  };
  // React emoji and options:
  const [selectedMessage, setSelectedMessage] = useState(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const openPopup = (msg) => {
    setSelectedMessage(msg);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };
  const closePopup = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 200,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start(() => setSelectedMessage(null));
  };
  // React emoji
  const [localReactions, setLocalReactions] = useState({});
  // State để Quản Lý Modal Hiển Thị Người Thả Tim
  const [reactorsModalVisible, setReactorsModalVisible] = useState(false);
  const [messageReactors, setMessageReactors] = useState([]);
  const [selectedMessageID, setSelectedMessageID] = useState(null);

  const handleReactToMessage = (emoji) => {
    socket.emit("react message", {
      userID: user.userID,
      chatID: selectedMessage.chatID,
      phoneSender: user.phone,
      messageID: selectedMessage.messageID,
      token: userParsed?.accessToken,
    });

    setLocalReactions((prevReactions) => ({
      ...prevReactions,
      [selectedMessage.messageID]: emoji,
    }));

    // socket.on("react message fail", async (message) => {
    //   try {
    //     const res = await axiosConfig(token.freshToken).get(
    //       "user-service/api/account/refreshToken"
    //     );
    //     if (res.data.status == "OK") {
    //       socket.emit("react message", {
    //         userID: user.userID,
    //         chatID: selectedMessage.chatID,
    //         phoneSender: user.phone,
    //         messageID: selectedMessage.messageID,
    //         token: userParsed?.accessToken,
    //       });
    //       // lưu lại access token mới cho user
    //       const userJson = await AsyncStorage.getItem("userCurrent");
    //       const user = JSON.parse(userJson);
    //       const updateUser = {
    //         ...user,
    //         accessToken: res.data.accessToken,
    //         refreshToken: res.data.refreshToken,
    //       };
    //       await AsyncStorage.setItem("userCurrent", JSON.stringify(updateUser));
    //     }
    //   } catch (err) {
    //     console.log(err.response);
    //   }
    // });

    setMessages((prevMessages) =>
      prevMessages.map((msg) =>
        msg.messageID === selectedMessage?.messageID
          ? {
              ...msg,
              reaction: emoji,
              hasReacted: true, // Đánh dấu là đã react
              reactions: [...(msg.reactions || []), { userID: user.userID }], // Thêm user vào mảng reactions
            }
          : msg
      )
    );
  };
  // Lắng nghe sự kiện react emoji từ server
  useEffect(() => {
    if (!socket) return;

    socket.on("Has message been reacted", ({ message }) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) => {
          if (msg.messageID === message.messageID) {
            const hasNewReaction = message.phoneMemberReact?.length > 0;
            const updatedMsg = {
              ...msg,
              reaction: hasNewReaction
                ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
                : null,
              reactions: message.phoneMemberReact ?? [],
              hasReacted: hasNewReaction,
            };

            // Cập nhật modal nếu đang mở đúng tin nhắn đó
            if (
              reactorsModalVisible &&
              selectedMessageForReaction?.messageID === message.messageID
            ) {
              setSelectedMessageForReaction(updatedMsg);
              setMessageReactors(updatedMsg.reactions);
            }

            return updatedMsg;
          }
          return msg;
        })
      );
    });
  }, [socket, localReactions]);

  // Lưu trữ vào AsyncStorage
  useEffect(() => {
    return () => {
      const messagesToSave = messages.map((msg) => ({
        messageID: msg.messageID,
        hasReacted: msg.hasReacted,
        reactions: msg.reactions,
      }));
      AsyncStorage.setItem(
        "messageReactionsStatus",
        JSON.stringify(messagesToSave)
      ).catch((error) =>
        console.error("Lỗi khi lưu trạng thái reaction:", error)
      );
    };
  }, [messages]);

  // Đọc dữ liệu AsyncStorage khi vào lại Chat
  useEffect(() => {
    const loadReactionsStatus = async () => {
      try {
        const storedReactionsStatus = await AsyncStorage.getItem(
          "messageReactionsStatus"
        );
        if (storedReactionsStatus) {
          const parsedStatus = JSON.parse(storedReactionsStatus);
          setMessages((prevMessages) => {
            const updatedMessages = prevMessages.map((msg) => {
              const storedItem = parsedStatus.find(
                (item) => item.messageID === msg.messageID
              );
              return storedItem
                ? {
                    ...msg,
                    hasReacted: storedItem.hasReacted,
                    reactions: storedItem.reactions || [],
                  }
                : msg;
            });
            // console.log(
            //   "State messages sau khi tải từ AsyncStorage:",
            //   updatedMessages
            // ); // Thêm log này
            return updatedMessages;
          });
        }
      } catch (error) {
        console.error("Lỗi khi tải trạng thái reaction:", error);
      }
    };

    loadReactionsStatus();
  }, []);

  // State để theo dõi tin nhắn đang hiển thị modal
  const [selectedMessageForReaction, setSelectedMessageForReaction] =
    useState(null);
  // Thu hồi emoji
  const handleUnreactMessage = (messageID) => {
    socket.emit("un react message", {
      userID: user.userID,
      chatID: selectedMessageForReaction.chatID,
      phoneSender: user.phone,
      messageID: messageID,
      token: userParsed?.accessToken,
    });

    setMessages((prevMessages) => {
      const updatedMessages = prevMessages.map((msg) => {
        if (msg.messageID === messageID) {
          const updatedReactions =
            msg.reactions?.filter((r) => r.userID !== user.userID) || [];

          const updatedMsg = {
            ...msg,
            hasReacted: updatedReactions.length > 0,
            reactions: updatedReactions,
            reaction:
              updatedReactions.length > 0
                ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
                : null,
          };

          // Cập nhật lại selectedMessageForReaction và messageReactors ngay tại đây
          if (selectedMessageForReaction?.messageID === messageID) {
            setSelectedMessageForReaction(updatedMsg);
            setMessageReactors(updatedReactions);
          }

          return updatedMsg;
        }
        return msg;
      });

      return updatedMessages;
    });

    setTimeout(() => {
      setReactorsModalVisible(false);
    }, 100); // Đảm bảo render lại trước khi đóng
  };

  // Lắng nghe sự kiện unreact từ server
  useEffect(() => {
    if (!socket) return;

    socket.on("Has message been un reacted", ({ message }) => {
      if (message && message.messageID) {
        setMessages((prevMessages) =>
          prevMessages.map((msg) => {
            if (msg.messageID === message.messageID) {
              const updatedMsg = {
                ...msg,
                hasReacted: message.phoneMemberReact?.some(
                  (r) => r.userID === user.userID
                ),
                reactions: message.phoneMemberReact ?? [],
                reaction:
                  (message.phoneMemberReact ?? []).length > 0
                    ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
                    : null,
              };

              if (
                reactorsModalVisible &&
                selectedMessageForReaction?.messageID === message.messageID
              ) {
                setSelectedMessageForReaction(updatedMsg);
                setMessageReactors(updatedMsg.reactions);
              }

              return updatedMsg;
            }
            return msg;
          })
        );
      }
    });

    // return () => {
    //   socket.off("Has message been un reacted", handleUnreact); // Clean up the listener
    // };
  }, [socket, reactorsModalVisible, selectedMessageForReaction]);

  // Tạo một hook để đồng bộ messageReactors
  useEffect(() => {
    if (selectedMessageForReaction) {
      setMessageReactors(selectedMessageForReaction.reactions ?? []);
    }
  }, [selectedMessageForReaction]);

  // Revoke message
  const handleRevokeMessage = () => {
    // Không cho phép thu hồi nếu không phải người gửi
    if (
      !selectedMessage ||
      selectedMessage.phoneSender.userID !== user.userID
    ) {
      return;
    }

    socket.emit("revoke message", {
      userID: user.userID,
      chatID: selectedMessage.chatID,
      phoneSender: user.phone,
      messageID: selectedMessage.messageID,
      token: userParsed?.accessToken,
    });

    socket.on("revoke message fail", async (message) => {
      try {
        const res = await axiosConfig(token.freshToken).get(
          "user-service/api/account/refreshToken"
        );
        if (res.data.status == "OK") {
          socket.emit("revoke message", {
            userID: user.userID,
            chatID: selectedMessage.chatID,
            phoneSender: user.phone,
            messageID: selectedMessage.messageID,
            token: userParsed?.accessToken,
          });
          // lưu lại access token mới cho user
          const userJson = await AsyncStorage.getItem("userCurrent");
          const user = JSON.parse(userJson);
          const updateUser = {
            ...user,
            accessToken: res.data.accessToken,
            refreshToken: res.data.refreshToken,
          };
          await AsyncStorage.setItem("userCurrent", JSON.stringify(updateUser));
        }
      } catch (err) {
        console.log(err.response);
      }
    });

    closePopup();
  };

  // Sự kiện thu hồi tin nhắn
  socket.on("Has message been revoked", ({ messageRevoke }) => {
    // Cập nhật tin nhắn trong màn Chat
    setMessages((prevMessages) =>
      prevMessages.map((msg) =>
        msg.messageID === messageRevoke.messageID
          ? { ...msg, isMessageRevoke: true, reaction: null }
          : msg
      )
    );

    // Cập nhật chatList Redux để ChatListItem cũng thay đổi
    dispatch(
      updateRevokedMessage({
        chatID: messageRevoke.chatID,
        messageID: messageRevoke.messageID,
      })
    );
  });

  // ------------------------------------------------------------------
  // Render Message
  const renderMessage = ({ item }) => {
    if (item.phoneMemberDelete?.includes(user.phone)) {
      return <></>;
    } else {
      return (
        <View
          style={{
            alignItems:
              item.type == "notify"
                ? "center"
                : item.phoneSender.userID === user.userID
                ? "flex-end"
                : "flex-start",
            marginVertical: 5,
          }}
        >
          <View style={{ position: "relative" }}>
            {/* Các loại tin nhắn */}
            {item.type === "text" ? (
              item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>

                  <TouchableOpacity
                    onLongPress={() => {
                      item.isMessageRevoke ? null : openPopup(item);
                    }}
                    style={[
                      styles.messageContainer,
                      styles.otherMessage,
                      selectedMessage?.id === item.messageID && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                      item.phoneMemberDetele?.includes(user.phone) && {
                        width: 0,
                        height: 0,
                      },
                    ]}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray", width: 180 }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : item.replyMessageID ? (
                      <MessageReplyItem item={item} />
                    ) : (
                      <View>
                        <Text>{item.content}</Text>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "gray",
                            marginTop: 7,
                            marginLeft: 3,
                          }}
                        >
                          {formatUTC7(item.time)}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                // Tin nhắn của mình
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "flex-end",
                    width: "100%",
                    maxWidth: "90%",
                  }}
                >
                  <TouchableOpacity
                    onLongPress={() => openPopup(item)}
                    style={[
                      styles.messageContainer,
                      styles.myMessage,
                      selectedMessage?.id === item.messageID && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                      item.phoneMemberDetele?.includes(user.phone) && {
                        width: 0,
                        height: 0,
                      },
                    ]}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray" }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : item.replyMessageID ? (
                      <MessageReplyItem item={item} />
                    ) : (
                      <View>
                        <Text>{item.content}</Text>
                        <Text
                          style={{
                            fontSize: 12,
                            color: "gray",
                            marginTop: 7,
                            marginLeft: 3,
                          }}
                        >
                          {formatUTC7(item.time)}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              )
            ) : item.type === "image" ? (
              item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => viewImage(item)}
                    onLongPress={() => openPopup(item)}
                    style={[
                      styles.imageMessageContainer,
                      item.phoneSender.userID === user.userID
                        ? styles.myMessage
                        : styles.otherMessage,
                      selectedMessage?.id === item.id && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                    ]}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray" }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : (
                      <>
                        <Image
                          source={{ uri: item.content }}
                          style={{ width: 200, height: 200, borderRadius: 10 }}
                        />
                        <Text
                          style={{ fontSize: 12, color: "gray", marginTop: 7 }}
                        >
                          {formatUTC7(item.time)}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                // Tin nhắn của mình
                <TouchableOpacity
                  onPress={() => viewImage(item)}
                  onLongPress={() => openPopup(item)}
                  style={[
                    styles.imageMessageContainer,
                    item.phoneSender.userID === user.userID
                      ? styles.myMessage
                      : styles.otherMessage,
                    selectedMessage?.id === item.id && {
                      borderColor: "#0c84ff",
                      borderWidth: 1.5,
                      shadowColor: "#0c84ff",
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                    },
                  ]}
                >
                  {item.isMessageRevoke ? (
                    <Text style={{ fontSize: 15, color: "gray" }}>
                      Tin nhắn đã được thu hồi
                    </Text>
                  ) : (
                    <>
                      <Image
                        source={{ uri: item.content }}
                        style={{ width: 200, height: 200, borderRadius: 10 }}
                      />
                      <Text
                        style={{ fontSize: 12, color: "gray", marginTop: 7 }}
                      >
                        {formatUTC7(item.time)}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )
            ) : item.type === "file" &&
              item.content.substring(item.content.lastIndexOf(".") + 1) ===
                "mp4" ? (
              item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                  <TouchableOpacity
                    style={[
                      item.phoneSender.userID === user.userID
                        ? styles.myMessage
                        : styles.otherMessage,
                      selectedMessage?.id === item.id && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                      { alignItems: "flex-start", marginVertical: 5 },
                    ]}
                    onPress={() => {
                      setPreviewVideo(item);
                      setVideoPreviewVisible(true);
                    }}
                    onLongPress={() => openPopup(item)}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray" }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : (
                      <>
                        <Video
                          source={{ uri: item.content }}
                          style={{
                            width: 220,
                            height: 220,
                            borderRadius: 10,
                            backgroundColor: "#000",
                          }}
                          resizeMode="contain"
                          useNativeControls={true}
                          shouldPlay={false}
                          onError={(e) =>
                            console.log("📛 Video render error:", e)
                          }
                          onLoad={(status) =>
                            console.log("✅ Chat Video loaded:", status)
                          }
                        />
                        <Text
                          style={{ fontSize: 12, color: "gray", marginTop: 5 }}
                        >
                          {formatUTC7(item.time)}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                // Tin nhắn của mình
                <TouchableOpacity
                  style={[
                    item.phoneSender.userID === user.userID
                      ? styles.myMessage
                      : styles.otherMessage,
                    selectedMessage?.id === item.id && {
                      borderColor: "#0c84ff",
                      borderWidth: 1.5,
                      shadowColor: "#0c84ff",
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                    },
                    { alignItems: "flex-start", marginVertical: 5 },
                  ]}
                  onPress={() => {
                    setPreviewVideo(item);
                    setVideoPreviewVisible(true);
                  }}
                  onLongPress={() => openPopup(item)}
                >
                  {item.isMessageRevoke ? (
                    <Text style={{ fontSize: 15, color: "gray" }}>
                      Tin nhắn đã được thu hồi
                    </Text>
                  ) : (
                    <>
                      <Video
                        source={{ uri: item.content }}
                        style={{
                          width: 220,
                          height: 220,
                          borderRadius: 10,
                          backgroundColor: "#000",
                        }}
                        resizeMode="contain"
                        useNativeControls={true}
                        shouldPlay={false}
                        onError={(e) =>
                          console.log("📛 Video render error:", e)
                        }
                        onLoad={(status) =>
                          console.log("✅ Chat Video loaded:", status)
                        }
                      />
                      <Text
                        style={{ fontSize: 12, color: "gray", marginTop: 5 }}
                      >
                        {formatUTC7(item.time)}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )
            ) : item.type === "groupMedia" ? (
              item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                </View>
              ) : (
                // Tin nhắn của mìnhm
                <TouchableOpacity
                  style={{
                    alignItems:
                      item.phoneSender.userID === user.userID
                        ? "flex-start"
                        : "flex-end",
                    marginVertical: 5,
                  }}
                  onLongPress={() => openPopup(item)}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      maxWidth: 230,
                      padding: 5,
                      gap: 5,
                      backgroundColor: "cyan",
                    }}
                  >
                    {item.mediaList.map((media, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          const allMedia = item.mediaList;
                          const currentIndex = allMedia.findIndex(
                            (m) => m.uri === media.uri
                          );
                          setGroupPreviewImages(
                            allMedia.map((photo) => ({
                              ...photo,
                              timestamp:
                                photo.timestamp || new Date().toISOString(),
                            }))
                          );
                          setGroupPreviewIndex(
                            currentIndex >= 0 ? currentIndex : 0
                          );
                          setGroupPreviewVisible(true);
                        }}
                      >
                        {media.type === "photo" ? (
                          <Image
                            source={{ uri: media.uri }}
                            style={{
                              width: 70,
                              height: 70,
                              borderRadius: 8,
                            }}
                          />
                        ) : (
                          <View style={{ position: "relative" }}>
                            <Video
                              source={{ uri: media.uri }}
                              style={{
                                width: 70,
                                height: 70,
                                borderRadius: 8,
                                backgroundColor: "#000",
                              }}
                              resizeMode="cover"
                              shouldPlay={false}
                            />
                            <View
                              style={{
                                position: "absolute",
                                top: 25,
                                left: 25,
                              }}
                            >
                              <AntDesign
                                name="playcircleo"
                                size={20}
                                color="white"
                              />
                            </View>
                          </View>
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "gray",
                      marginTop: 5,
                      left: 15,
                    }}
                  >
                    {formatUTC7(item.time)}
                  </Text>
                </TouchableOpacity>
              )
            ) : item.type === "sticker" ? (
              item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setPreviewVideo(item);
                      setVideoPreviewVisible(true);
                    }}
                    onLongPress={() => openPopup(item)}
                    style={[
                      styles.imageMessageContainer,
                      item.phoneSender.userID === user.userID
                        ? styles.myMessage
                        : styles.otherMessage,
                      {
                        backgroundColor: item.isMessageRevoke
                          ? "#d2effd"
                          : "transparent",
                      },
                      selectedMessage?.id === item.id && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                    ]}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray" }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : (
                      <>
                        <Image
                          source={{ uri: item.content }}
                          style={{ width: 140, height: 140, borderRadius: 10 }}
                        />
                        <Text
                          style={{ fontSize: 12, color: "gray", marginTop: 7 }}
                        >
                          {formatUTC7(item.time)}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => {
                    setPreviewVideo(item);
                    setVideoPreviewVisible(true);
                  }}
                  onLongPress={() => openPopup(item)}
                  style={[
                    styles.imageMessageContainer,
                    item.phoneSender.userID === user.userID
                      ? styles.myMessage
                      : styles.otherMessage,
                    {
                      backgroundColor: item.isMessageRevoke
                        ? "#d2effd"
                        : "transparent",
                    },
                    selectedMessage?.id === item.id && {
                      borderColor: "#0c84ff",
                      borderWidth: 1.5,
                      shadowColor: "#0c84ff",
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                    },
                  ]}
                >
                  {item.isMessageRevoke ? (
                    <Text style={{ fontSize: 15, color: "gray" }}>
                      Tin nhắn đã được thu hồi
                    </Text>
                  ) : (
                    <>
                      <Image
                        source={{ uri: item.content }}
                        style={{ width: 140, height: 140, borderRadius: 10 }}
                      />
                      <Text
                        style={{ fontSize: 12, color: "gray", marginTop: 7 }}
                      >
                        {formatUTC7(item.time)}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )
            ) : item.type === "file" ? (
              item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                  <TouchableOpacity
                    onLongPress={() => openPopup(item)}
                    style={[
                      styles.documentMessageContainer,
                      item.phoneSender.userID === user.userID
                        ? styles.myMessage
                        : styles.otherMessage,
                      selectedMessage?.id === item.id && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                    ]}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray" }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : (
                      <>
                        <TouchableOpacity
                          onPress={() => {
                            // Sharing.isAvailableAsync().then((available) => {
                            //   if (available) {
                            //     Sharing.shareAsync(item.content);
                            //   } else {
                            //     Alert.alert("Thiết bị không hỗ trợ mở tài liệu.");
                            //   }
                            // });
                            Linking.openURL(item.content).catch((err) =>
                              console.error("Error opening document:", err)
                            );
                          }}
                        >
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 5,
                            }}
                          >
                            <FontAwesome5
                              name={getFileTypeIcon(
                                item.content.substring(
                                  item.content.lastIndexOf(".") + 1
                                )
                              )}
                              size={24}
                              color="#007AFF"
                            />
                            <Text
                              style={{
                                color: "#007AFF",
                                textDecorationLine: "underline",
                                width: 150,
                              }}
                            >
                              {item.content.substring(
                                item.content.lastIndexOf("-") + 1
                              )}
                            </Text>
                          </View>
                        </TouchableOpacity>
                        <Text
                          style={{ fontSize: 12, color: "gray", marginTop: 7 }}
                        >
                          {formatUTC7(item.time)}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onLongPress={() => openPopup(item)}
                  style={[
                    styles.documentMessageContainer,
                    item.phoneSender.userID === user.userID
                      ? styles.myMessage
                      : styles.otherMessage,
                    selectedMessage?.id === item.id && {
                      borderColor: "#0c84ff",
                      borderWidth: 1.5,
                      shadowColor: "#0c84ff",
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                    },
                  ]}
                >
                  {item.isMessageRevoke ? (
                    <Text style={{ fontSize: 15, color: "gray" }}>
                      Tin nhắn đã được thu hồi
                    </Text>
                  ) : (
                    <>
                      <TouchableOpacity
                        onPress={() => {
                          // Sharing.isAvailableAsync().then((available) => {
                          //   if (available) {
                          //     Sharing.shareAsync(item.content);
                          //   } else {
                          //     Alert.alert("Thiết bị không hỗ trợ mở tài liệu.");
                          //   }
                          // });
                          Linking.openURL(item.content).catch((err) =>
                            console.error("Error opening document:", err)
                          );
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 5,
                          }}
                        >
                          <FontAwesome5
                            name={getFileTypeIcon(
                              item.content.substring(
                                item.content.lastIndexOf(".") + 1
                              )
                            )}
                            size={24}
                            color="#007AFF"
                          />
                          <Text
                            style={{
                              color: "#007AFF",
                              textDecorationLine: "underline",
                              width: 150,
                            }}
                          >
                            {item.content.substring(
                              item.content.lastIndexOf("-") + 1
                            )}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      <Text
                        style={{ fontSize: 12, color: "gray", marginTop: 7 }}
                      >
                        {formatUTC7(item.time)}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )
            ) : (
              item.type == "audio" &&
              (item.phoneSender.userID !== user.userID ? (
                // Tin nhắn của người khác
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    maxWidth: "90%",
                  }}
                >
                  {/* Avatar */}
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      backgroundColor: "cyan",
                      borderRadius: 15,
                      marginRight: 6,
                    }}
                  >
                    <Image
                      source={{ uri: item.phoneSender.avatar }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                  <TouchableOpacity
                    onLongPress={() => openPopup(item)}
                    style={[
                      {
                        backgroundColor: "#E5F6FF",
                        padding: 10,
                        borderRadius: 10,
                        alignItems: "center",
                        maxWidth: "80%",
                      },
                      item.phoneSender.userID === user.userID
                        ? styles.myMessage
                        : styles.otherMessage,
                      selectedMessage?.id === item.id && {
                        borderColor: "#0c84ff",
                        borderWidth: 1.5,
                        shadowColor: "#0c84ff",
                        shadowOpacity: 0.3,
                        shadowRadius: 4,
                      },
                    ]}
                  >
                    {item.isMessageRevoke ? (
                      <Text style={{ fontSize: 15, color: "gray" }}>
                        Tin nhắn đã được thu hồi
                      </Text>
                    ) : (
                      <View style={{ flexDirection: "row", gap: 5 }}>
                        <TouchableOpacity
                          onPress={() =>
                            playAudio(item.content, item.messageID)
                          }
                        >
                          <AntDesign
                            name={
                              playingMessageId == item.messageID
                                ? "pause"
                                : "play"
                            }
                            size={30}
                            color="#007AFF"
                          />
                        </TouchableOpacity>
                        <View
                          style={{
                            height: 50,
                            width: 160,
                            flexDirection: "column",
                          }}
                        >
                          <View style={{ width: 160, height: 34 }}>
                            <Text>
                              {item.content.split("//")[1].split("/")[1]}
                            </Text>
                          </View>
                        </View>
                        <TouchableOpacity
                          style={{
                            backgroundColor: "lime",
                            borderRadius: 10,
                            width: 35,
                            height: 35,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <MaterialCommunityIcons name="translate" size={20} />
                        </TouchableOpacity>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onLongPress={() => openPopup(item)}
                  style={[
                    {
                      backgroundColor: "#E5F6FF",
                      padding: 10,
                      borderRadius: 10,
                      alignItems: "center",
                      maxWidth: "80%",
                    },
                    item.phoneSender.userID === user.userID
                      ? styles.myMessage
                      : styles.otherMessage,
                    selectedMessage?.id === item.id && {
                      borderColor: "#0c84ff",
                      borderWidth: 1.5,
                      shadowColor: "#0c84ff",
                      shadowOpacity: 0.3,
                      shadowRadius: 4,
                    },
                  ]}
                >
                  {item.isMessageRevoke ? (
                    <Text style={{ fontSize: 15, color: "gray" }}>
                      Tin nhắn đã được thu hồi
                    </Text>
                  ) : (
                    <View style={{ flexDirection: "row", gap: 5 }}>
                      <TouchableOpacity
                        onPress={() => playAudio(item.content, item.messageID)}
                      >
                        <AntDesign
                          name={
                            playingMessageId == item.messageID
                              ? "pause"
                              : "play"
                          }
                          size={30}
                          color="#007AFF"
                        />
                      </TouchableOpacity>
                      <View
                        style={{
                          height: 50,
                          width: 160,
                          flexDirection: "column",
                        }}
                      >
                        <View
                          style={{
                            width: 160,
                            height: 34,
                          }}
                        >
                          <Text>
                            {item.content.split("//")[1].split("/")[1]}
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={{
                          backgroundColor: "lime",
                          borderRadius: 10,
                          width: 35,
                          height: 35,
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <MaterialCommunityIcons name="translate" size={20} />
                      </TouchableOpacity>
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}

            {/* ❤️ Hiển thị emoji bên trong trái tim nếu có phản ứng */}
            {item.reaction && (
              <TouchableOpacity
                onPress={() => {
                  const latestMessage = messages.find(
                    (m) => m.messageID === item.messageID
                  );
                  if (latestMessage) {
                    // Nếu latestMessage chưa có reactions, giữ lại fallback từ local state nếu có
                    const reactions = latestMessage.reactions ?? [];
                    setSelectedMessageForReaction({
                      ...latestMessage,
                      reactions,
                    });
                    setMessageReactors(reactions); // cập nhật rõ ràng messageReactors ngay khi mở modal
                  }

                  setReactorsModalVisible(true);
                }}
                style={{
                  position: "absolute",
                  bottom: item.phoneSender.userID !== user.userID ? -10 : -10,
                  right: item.phoneSender.userID !== user.userID ? 35 : -5,
                  backgroundColor: "transparent",
                  borderRadius: 20,
                  paddingHorizontal: 4,
                  paddingVertical: 1,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image
                    source={item.reaction}
                    style={{ width: 20, height: 20 }}
                  />
                  {item.reactions && item.reactions.length > 0 && (
                    <Text
                      style={{
                        fontSize: 12,
                        marginLeft: 4,
                        fontWeight: "bold",
                        color: "#333",
                      }}
                    >
                      {item.reactions.length}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            )}

            {/** item thông báo đã ghim hoặc thu hồi tin nhắn */}
            {item.type == "notify" && (
              <View
                style={{
                  width: "85%",
                  height: 30,
                  borderRadius: 20,
                  flexDirection: "row",
                  justifyContent: "space-around",
                  alignItems: "center",
                  backgroundColor: "rgba(255,255,255,0.9)",
                  paddingHorizontal: 4,
                }}
              >
                <SimpleLineIcons name="pin" size={15} />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "500",
                    textAlign: "center",
                    width: "88%",
                  }}
                >
                  {item.content}
                </Text>
              </View>
            )}
          </View>
        </View>
      );
    }
  };
  // Send text message
  const sendMessage = () => {
    if (newMessage.trim() && messageReply) {
      handleReplyMessage();
    } else if (newMessage.trim()) {
      sendMessageViaSocket({
        text: newMessage,
      });
      setNewMessage("");
    }
  };

  // Cập nhật tự động load ảnh đại diện nhóm từ socket

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header */}
        <View>
          <View style={styles.headerContainer}>
            <View style={styles.headerLeftGroup}>
              <TouchableOpacity>
                <AntDesign
                  name="left"
                  size={20}
                  color="white"
                  // () => navigation.goBack()
                  onPress={() => {
                    {
                      item?.typeChat === "group"
                        ? navigation.reset({
                            index: 0,
                            routes: [{ name: "Tab" }],
                          })
                        : navigation.reset({
                            index: 0,
                            routes: [{ name: "Tab" }],
                          })
                    }
                  }}
                />
              </TouchableOpacity>

              <View style={{ flexDirection: "column", top: 10 }}>
                <TouchableOpacity>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      fontSize: 17,
                      color: "#fff",
                      fontWeight: "600",
                      letterSpacing: 0.25,
                    }}
                  >
                    {item?.typeChat === "group"
                      ? item?.nameChat || "Nhóm Zalo"
                      : item?.nameChat || "Người dùng Zalo"}
                  </Text>
                </TouchableOpacity>
                {/* Status when add user */}
                <View
                  style={{
                    padding: 3,
                    width: 100,
                    justifyContent: "center",
                    alignItems: "flex-start",
                  }}
                >
                  <Text style={{ color: "#fff", fontSize: 12 }}>
                    {item?.typeChat === "group"
                      ? `${
                          member != null ? member.length : item.member.length
                        } thành viên`
                      : "Đang hoạt động"}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.headerRightGroup}>
              {/* Contain Call, Video Call and More */}
              <TouchableOpacity
                onPress={() => {
                  // trường hợp gọi đơn
                  if (item.typeChat == "group") {
                    callUser(item.chatID, user);
                    navigation.navigate("Calling", { item: item });
                  } else {
                    const fromUser = item.member.find(
                      (item) => item.phone != user.phone
                    );
                    callUser(fromUser.userID, user);
                    navigation.navigate("Calling", { item: fromUser, pc: pc });
                  }
                }}
              >
                <Feather name="phone" size={24} color="white" />
              </TouchableOpacity>
              <TouchableOpacity>
                <Feather name="video" size={24} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  {
                    item.typeChat === "group"
                      ? // Setting chat nhóm
                        navigation.navigate("GroupSettingsScreen", {
                          item: {
                            ...item,
                            avatar: item?.avatar || item?.image?.uri || null, // đảm bảo có avatar nhóm
                          },
                        })
                      : // Setting chat đơn
                        navigation.navigate("SingleSettingScreen", {
                          item: {
                            ...item,
                            avatar: item?.avatar || item?.image?.uri || null, 
                          },
                        })
                  }
                }}
              >
                <Feather name="list" size={24} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Message Container */}
        {messages && messages.length > 0 ? (
          <>
            {arrMessagePinRedux.length > 0 && (
              <View style={styles.card}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={20}
                  color="#2E89FF"
                  style={styles.icon}
                />

                <View style={styles.textContainer}>
                  {arrMessagePinRedux[0].type == "image" ? (
                    <Image
                      source={{
                        uri: arrMessagePinRedux[0].content,
                      }}
                      style={{ width: 40, height: 40, marginBottom: 4 }}
                    />
                  ) : (
                    <Text style={styles.messageText} numberOfLines={1}>
                      {arrMessagePinRedux[0].content}
                    </Text>
                  )}

                  <Text style={styles.senderText}>
                    Tin nhắn của{" "}
                    {arrMessagePinRedux[0].phoneSender.phone == user.phone
                      ? "Bạn"
                      : arrMessagePinRedux[0].phoneSender.name}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.likeButton}
                  onPress={() => handleOpenModalPinMessage()}
                >
                  <Text style={styles.likeText}>
                    {arrMessagePinRedux.length > 0
                      ? `+${arrMessagePinRedux.length}`
                      : ""}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#2E89FF" />
                </TouchableOpacity>
              </View>
            )}
            <ImageBackground
              source={{
                uri: item.background || "https://picsum.photos/600/900",
              }} // ảnh nền
              style={styles.background}
              resizeMode="cover"
            >
              <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item, index) =>
                  item.messageID || item.massageID || `msg-${index}`
                }
                contentContainerStyle={[
                  styles.chatList,
                  isRecordingModalVisible && styles.shiftUp,
                  isEllipsisHorizontalVisible && styles.shiftUp,
                  isChooseImageVisible && styles.shiftUp,
                  isChooseStickerVisible && styles.shiftUp,
                ]}
                onContentSizeChange={() =>
                  flatListRef.current.scrollToEnd({ animated: true })
                }
                onScroll={(event) => {
                  const offsetY = event.nativeEvent.contentOffset.y;
                  if (offsetY <= 10) {
                    // Xử lý sự kiện scroll tới top ở đây
                    (async () => {
                      try {
                        const res = await axiosConfig(
                          userParsed.accessToken
                        ).post(
                          `/chat-service/api/chat/get-message-chat/${user.userID}`,
                          {
                            phoneSender: user.phone,
                            chatID: item.chatID,
                            skipItem: 10,
                          }
                        );
                        if (res.data.status == "OK") {
                          let newListMessage = [...messages];
                          res.data.listChat.map((item) => {
                            if (
                              newListMessage.findIndex(
                                (j) => j.messageID == item.messageID
                              ) == -1
                            ) {
                              newListMessage = [item, ...newListMessage];
                            }
                          });
                          if (newListMessage.length > messages.length)
                            setMessages((prev) => [...newListMessage]);
                        }
                      } catch (err) {
                        console.log(err);
                      }
                    })();
                  }
                }}
                scrollEventThrottle={16}
              />
            </ImageBackground>
          </>
        ) : (
          <>
            <View style={[styles.emptyContainer]}>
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
                    <Image
                      source={
                        item.coverImage || {
                          uri: "https://th.bing.com/th/id/OIP.Cdm86CJYnCUROjPy9iXs1AHaE8?rs=1&pid=ImgDetMain",
                        }
                      }
                      style={styles.defaultImage}
                    />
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
                        source={
                          item.image || {
                            uri: "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                          }
                        }
                        style={{ width: 40, height: 40, borderRadius: 50 }}
                      />
                    </TouchableOpacity>

                    {/* User Detail Right */}
                    <View style={{ width: "65%", height: "100%" }}>
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={styles.userName}
                      >
                        {item?.typeChat === "group"
                          ? item?.nameChat || "Nhóm Zalo"
                          : item?.name || "Người dùng Zalo"}
                      </Text>
                      <Text style={styles.subMessage}>
                        Let start this conversations with great stories!
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
            {/* Sent request friends */}
            {/* <TouchableOpacity
              style={[
                styles.requestContainer,
                isFriendRequestSent && {
                  backgroundColor: "#f2f2f2",
                  opacity: 0.5,
                },
              ]}
              onPress={
                isFriendRequestSent
                  ? null
                  : () =>
                      navigation.navigate("RequestFriendOnChat", {
                        item,
                        onRequestSent: () => setIsFriendRequestSent(true),
                      })
              }
              activeOpacity={isFriendRequestSent ? 1 : 0.7} // Không hiệu ứng khi nhấn
              disabled={isFriendRequestSent} // Ngăn click luôn
            >
              <Feather
                name={isFriendRequestSent ? "" : "user-plus"}
                size={20}
                color={isFriendRequestSent ? "#888" : "#000"}
              />
              <Text
                style={{
                  fontSize: 16,
                  color: isFriendRequestSent ? "#888" : "#000",
                }}
              >
                {isFriendRequestSent ? "Đã gửi yêu cầu kết bạn" : "Kết bạn"}
              </Text>
            </TouchableOpacity> */}
          </>
        )}

        {/* Trạng thái nhập */}
        {/* {isTyping && (
          <Text style={styles.typingText}>
            {Platform.OS === "web"
              ? `${item.name} Đang soạn tin trên máy tính ...`
              : `${item.name} Đang soạn tin ...`}
          </Text>
        )} */}

        <View
          style={[
            styles.inputContainer,
            { height: keyboardVisible ? 55 : 70 },
            isRecordingModalVisible && styles.shiftUp,
            isEllipsisHorizontalVisible && styles.shiftUp,
            isChooseImageVisible && styles.shiftUp,
            isChooseStickerVisible && styles.shiftUp,
          ]}
        >
          {showPopupReplyMessage == true && (
            <ModalReplyMessage
              item={messageReply}
              onClose={() => setShowPopupReplyMessage(false)}
            />
          )}
          {/* // Nếu có ảnh đã chọn, hiển thị UI mới */}
          {isSelectedImage.length > 0 ? (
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

              <TouchableOpacity
                style={styles.sendButton}
                onPress={sendSelectedImages}
              >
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
                  color={option.isChooseStickerActive ? "#0c84ff" : "#666"}
                  style={{ marginTop: 3 }}
                />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="Tin nhắn"
                placeholderTextColor="#999"
                value={newMessage}
                onChangeText={handleTyping}
                onFocus={() => {
                  setKeyboardVisible(true);
                  setChooseImageVisible(false);
                  setChooseStickerVisible(false);
                  setRecordingModalVisible(false);
                  setEllipsisHorizontalVisible(false);
                  setOption((prev) => {
                    return {
                      ...prev,
                      isMicActive: false,
                      isChooseStickerActive: false,
                      isChooseImageActive: false,
                      isEllipsisHorizontalActive: false,
                    };
                  });
                }}
              />

              {/* Nếu có tin nhắn trong TextInput, thay đổi Input container */}
              {newMessage.trim() === "" ? (
                <>
                  <TouchableOpacity style={styles.iconButton}>
                    <Icon
                      name="ellipsis-horizontal"
                      size={23}
                      onPress={toggleelElipsisHorizontalModal}
                      color={
                        option.isEllipsisHorizontalActive ? "#0c84ff" : "#666"
                      }
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={toggleRecordingModal}
                    style={styles.iconButton}
                  >
                    <MaterialCommunityIcons
                      name="microphone-outline"
                      size={23}
                      color={option.isMicActive ? "#0c84ff" : "#666"}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={toggleChooseImageModal}
                  >
                    <Icon
                      name="image"
                      size={23}
                      color={option.isChooseImageActive ? "#0c84ff" : "#666"}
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
                      <TouchableOpacity
                        style={styles.option}
                        onPress={openDocumentPicker}
                      >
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
                    <View
                      style={{
                        backgroundColor: "#fff",
                        gap: 15,
                        borderRadius: 10,
                        alignItems: "center",
                        height: 290,
                        width: "100%",
                        justifyContent: "flex-start",
                        paddingVertical: 10,
                      }}
                    >
                      <View
                        style={{
                          backgroundColor: "#E5F6FF",
                          padding: 10,
                          borderRadius: 10,
                          width: "70%",
                          height: 55,
                          justifyContent: "center",
                          alignItems: "center",
                          borderRadius: 20,
                        }}
                      >
                        <Text>
                          Đang ghi âm...{" "}
                          {Math.floor(recordingDuration / 60)
                            .toString()
                            .padStart(2, "0")}
                          :
                          {(recordingDuration % 60).toString().padStart(2, "0")}
                        </Text>
                      </View>
                      <View style={{ alignItems: "center" }}>
                        <Text>Thả tay để gửi</Text>
                        <Text>Vuốt sang phải để bật chế độ rảnh tay</Text>
                      </View>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "60%",
                        }}
                      >
                        <TouchableOpacity>
                          <MaterialCommunityIcons
                            name="delete-outline"
                            size={30}
                            color="gray"
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            styles.microphoneButton,
                            { backgroundColor: "red" },
                          ]}
                          onPress={stopRecording}
                        >
                          <Icon name="mic" size={40} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity>
                          <MaterialCommunityIcons
                            name="lock-outline"
                            size={30}
                            color="gray"
                          />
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
                      style={[styles.microphoneButton, { marginTop: 70 }]}
                      onPress={startRecording}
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
                    // columnWrapperStyle={{ gap: 10 }}
                    contentContainerStyle={{
                      padding: 1,
                      flexGrow: 1,
                      width: "100%",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  />
                </ScrollView>
              </View>
            </View>
          )}

          {/* Xem ảnh khi nhấn*/}
          {isPreviewVisible && (
            <Modal
              animationType="fade"
              transparent={true}
              visible={isPreviewVisible}
              onRequestClose={() => setPreviewVisible(false)}
            >
              <View style={styles.previewContainer}>
                <View style={styles.overlayTop}>
                  {/* Go Back */}
                  <TouchableOpacity
                    style={styles.goBackButton}
                    onPress={() => setPreviewVisible(false)}
                  >
                    <AntDesign name="left" size={20} color="#fff" />
                  </TouchableOpacity>

                  {/* Thông tin người gửi */}
                  <View
                    style={{
                      width: "60%",
                      height: "100%",
                      justifyContent: "flex-end",
                      alignItems: "flex-start",
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      {/* Avatar người gửi */}
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 50,
                          overflow: "hidden",
                        }}
                      >
                        <Image
                          source={item.image}
                          style={{ width: 40, height: 40, borderRadius: 50 }}
                        />
                      </View>
                      {/* Thông tin người gửi và thời gian gửi */}
                      <View>
                        <Text style={styles.senderInfo}>{item.name}</Text>
                        <Text style={styles.timeSent}>
                          {calculateTimeSent(previewImage.timestamp)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Tải xuống */}
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={handleDownloadImage}
                  >
                    <AntDesign name="download" size={22} color="#fff" />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.downloadButton}>
                    <MaterialCommunityIcons
                      name="dots-vertical"
                      size={25}
                      color="#fff"
                    />
                  </TouchableOpacity>
                </View>

                {/* Hình ảnh */}
                <Image
                  source={{ uri: previewImage.content }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="contain"
                />

                {/* Overlay Bottom */}
                <View style={styles.overlayBottom}>
                  {/* Biểu tượng HD */}
                  <TouchableOpacity
                    style={{
                      backgroundColor: "rgba(0, 0, 0, 0.1)",
                      padding: 4,
                      borderRadius: 5,
                      borderColor: "white",
                      borderWidth: 0.5,
                      width: "10%",
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 13,
                        fontWeight: "500",
                        textAlign: "center",
                      }}
                    >
                      HD
                    </Text>
                  </TouchableOpacity>

                  {/* 3 nút bày tỏ cảm xúc */}
                  <View style={styles.reactionContainer}>
                    <TouchableOpacity style={styles.reactionButton}>
                      <AntDesign name="like1" size={20} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.reactionButton}>
                      <AntDesign name="heart" size={20} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.reactionButton}>
                      <AntDesign name="star" size={20} color="white" />
                    </TouchableOpacity>
                  </View>

                  {/* Nút chuyển tiếp tin nhắn */}
                  <TouchableOpacity style={styles.forwardButton}>
                    <Entypo name="forward" size={25} color="black" />
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          )}

          {/* Xem video khi nhấn */}
          {isVideoPreviewVisible && previewVideo && (
            <Modal
              animationType="fade"
              transparent={true}
              visible={isVideoPreviewVisible}
              onRequestClose={() => setVideoPreviewVisible(false)}
            >
              <View style={styles.previewContainer}>
                {/* Header */}
                <View style={styles.overlayTop}>
                  <TouchableOpacity
                    style={styles.goBackButton}
                    onPress={() => setVideoPreviewVisible(false)}
                  >
                    <AntDesign name="left" size={20} color="#fff" />
                  </TouchableOpacity>

                  {/* Thông tin người gửi */}
                  <View
                    style={{
                      width: "60%",
                      height: "100%",
                      justifyContent: "flex-end",
                      alignItems: "flex-start",
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      {/* Avatar người gửi */}
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 50,
                          overflow: "hidden",
                        }}
                      >
                        <Image
                          source={item.image}
                          style={{ width: 40, height: 40, borderRadius: 50 }}
                        />
                      </View>
                      {/* Thông tin người gửi và thời gian gửi */}
                      <View>
                        <Text style={styles.senderInfo}>{item.name}</Text>
                        <Text style={styles.timeSent}>
                          {calculateTimeSent(previewVideo.timestamp)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Tải xuống */}
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={handleDownloadVideo}
                  >
                    <AntDesign name="download" size={22} color="#fff" />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.downloadButton}>
                    <MaterialCommunityIcons
                      name="dots-vertical"
                      size={25}
                      color="#fff"
                    />
                  </TouchableOpacity>
                </View>

                {/* Video full */}
                <Video
                  source={{ uri: previewVideo.content }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="contain"
                  useNativeControls
                  shouldPlay
                />

                {/* Overlay Bottom */}
                <View style={styles.overlayBottom}>
                  {/* Biểu tượng HD */}
                  <TouchableOpacity
                    style={{
                      backgroundColor: "rgba(0, 0, 0, 0.1)",
                      padding: 4,
                      borderRadius: 5,
                      borderColor: "white",
                      borderWidth: 0.5,
                      width: "10%",
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 13,
                        fontWeight: "500",
                        textAlign: "center",
                      }}
                    >
                      HD
                    </Text>
                  </TouchableOpacity>

                  {/* 3 nút bày tỏ cảm xúc */}
                  <View style={styles.reactionContainer}>
                    <TouchableOpacity style={styles.reactionButton}>
                      <AntDesign name="like1" size={20} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.reactionButton}>
                      <AntDesign name="heart" size={20} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.reactionButton}>
                      <AntDesign name="star" size={20} color="white" />
                    </TouchableOpacity>
                  </View>

                  {/* Nút chuyển tiếp tin nhắn */}
                  <TouchableOpacity style={styles.forwardButton}>
                    <Entypo name="forward" size={25} color="black" />
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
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
                          onPress={() => handleCategoryPress(item)}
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
                    <Text>{selectedCategoryName}</Text>
                  </View>

                  <View style={styles.stickerListContainer}>
                    <FlatList
                      data={selectedStickers}
                      keyExtractor={(item) => item.id.toString()}
                      numColumns={4}
                      scrollEnabled
                      showsVerticalScrollIndicator={false}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={styles.stickerItem}
                          onPress={() => sentSticker(item)}
                        >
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

        {/* React emoji and options */}
        <Modal
          transparent
          visible={!!selectedMessage}
          animationType="fade"
          onRequestClose={closePopup}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.4)",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPressOut={closePopup}
            activeOpacity={1}
          >
            <Animated.View
              style={{
                backgroundColor: "#fff",
                borderRadius: 10,
                padding: 12,
                width: "90%",
                elevation: 5,
                transform: [{ scale: scaleAnim }],
              }}
            >
              {/* Emoji Section */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-around",
                  marginBottom: 10,
                }}
              >
                {[
                  require("../../../assets/img/Icon/red-heart-svgrepo-com.png"),
                ].map((emoji) => (
                  <TouchableOpacity
                    key={emoji}
                    onPress={() => {
                      handleReactToMessage(emoji);
                      closePopup();
                    }}
                  >
                    <Image source={emoji} style={{ width: 30, height: 30 }} />
                  </TouchableOpacity>
                ))}
              </View>

              {/* Action Section */}
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                }}
              >
                {[
                  { label: "Trả lời", icon: "↩️", action: openPopupReply },
                  {
                    label: "Chuyển tiếp",
                    icon: "📤",
                    action: () => {
                      setShowModalTransferMessage(true);
                      setMessageTransfer(selectedMessage);
                      closePopup();
                    },
                  },
                  { label: "Lưu Cloud", icon: "☁️" },
                  ...(selectedMessage?.phoneSender?.userID === user.userID
                    ? [
                        {
                          label: "Thu hồi",
                          icon: "♻️",
                          action: handleRevokeMessage,
                        },
                      ]
                    : []),
                  { label: "Sao chép", icon: "📋" },
                  { label: "Ghim", icon: "📌", action: handlePinMessage },
                  { label: "Nhắc hẹn", icon: "⏰" },
                  { label: "Chọn nhiều", icon: "✅" },
                  { label: "Tạo tin nhắn nhanh", icon: "⚡" },
                  { label: "Dịch", icon: "🌐" },
                  { label: "Đọc văn bản", icon: "🔊" },
                  { label: "Chi tiết", icon: "ℹ️" },
                  {
                    label: "Xoá",
                    icon: "🗑️",
                    danger: true,
                    action: handleDeleteMessage,
                  },
                ].map(({ label, icon, danger, action }) => (
                  <TouchableOpacity
                    key={label}
                    style={{
                      width: "30%",
                      marginVertical: 6,
                      alignItems: "center",
                    }}
                    onPress={() => {
                      if (action) {
                        action();
                      } else {
                        console.log(label, "on", selectedMessage?.id);
                        closePopup();
                      }
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>{icon}</Text>
                    <Text
                      style={{ color: danger ? "red" : "#333", fontSize: 12 }}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          </TouchableOpacity>
        </Modal>

        {/* Xem ảnh nhóm */}
        {groupPreviewVisible && (
          <Modal
            animationType="fade"
            transparent={false}
            visible={groupPreviewVisible}
            onRequestClose={() => setGroupPreviewVisible(false)}
          >
            <View style={styles.previewContainer}>
              {/* Header */}
              <View style={styles.overlayTop}>
                <TouchableOpacity
                  style={styles.goBackButton}
                  onPress={() => setGroupPreviewVisible(false)}
                >
                  <AntDesign name="left" size={20} color="#fff" />
                </TouchableOpacity>

                {/* Thông tin người gửi */}
                <View
                  style={{
                    width: "60%",
                    height: "100%",
                    justifyContent: "flex-end",
                    alignItems: "flex-start",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      gap: 10,
                      alignItems: "center",
                    }}
                  >
                    {/* Avatar người gửi */}
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 50,
                        overflow: "hidden",
                      }}
                    >
                      <Image
                        source={item.image}
                        style={{ width: 40, height: 40, borderRadius: 50 }}
                      />
                    </View>
                    {/* Thông tin người gửi và thời gian gửi */}
                    <View>
                      <Text style={styles.senderInfo}>{item.name}</Text>
                      <Text style={styles.timeSent}>
                        {/* Tính thời gian gửi nhiều ảnh */}
                        {groupPreviewImages[groupPreviewIndex]?.timestamp
                          ? calculateTimeSent(
                              groupPreviewImages[groupPreviewIndex].timestamp
                            )
                          : "Vừa xong"}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Tải xuống */}
                <TouchableOpacity
                  style={styles.downloadButton}
                  // onPress={handleDownloadVideo}
                >
                  <AntDesign name="download" size={22} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.downloadButton}>
                  <MaterialCommunityIcons
                    name="dots-vertical"
                    size={25}
                    color="#fff"
                  />
                </TouchableOpacity>
              </View>

              <FlatList
                data={groupPreviewImages}
                horizontal
                pagingEnabled
                initialScrollIndex={groupPreviewIndex}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
                getItemLayout={(data, index) => ({
                  length: Dimensions.get("window").width,
                  offset: Dimensions.get("window").width * index,
                  index,
                })}
                keyExtractor={(item, index) => `${item.uri}_${index}`}
                renderItem={({ item, index }) => (
                  <View
                    style={{
                      width: Dimensions.get("window").width,
                      height: Dimensions.get("window").height,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "black",
                    }}
                  >
                    {item.type === "photo" ? (
                      <Image
                        source={{ uri: item.uri }}
                        style={{ width: "100%", height: "100%" }}
                        resizeMode="contain"
                      />
                    ) : (
                      <Video
                        ref={(ref) => {
                          if (ref) videoRefs.current[index] = ref;
                        }}
                        source={{ uri: item.uri }}
                        style={{ width: "100%", height: "100%" }}
                        resizeMode="contain"
                        useNativeControls
                        shouldPlay={index === groupPreviewIndex}
                        onPlaybackStatusUpdate={(status) => {
                          if (status.didJustFinish) {
                            // Để phát lại được
                            const ref = videoRefs.current[index];
                            if (ref) {
                              ref.setPositionAsync(0);
                            }
                          }
                        }}
                        onError={(e) =>
                          console.log(
                            "❌ Lỗi khi phát video trong groupPreview:",
                            e
                          )
                        }
                        onLoad={(status) =>
                          console.log(
                            "✅ Đã load video trong groupPreview:",
                            status
                          )
                        }
                      />
                    )}
                  </View>
                )}
              />

              {/* Overlay Bottom */}
              <View style={styles.overlayBottom}>
                {/* Biểu tượng HD */}
                <TouchableOpacity
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.1)",
                    padding: 4,
                    borderRadius: 5,
                    borderColor: "white",
                    borderWidth: 0.5,
                    width: "10%",
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      fontSize: 13,
                      fontWeight: "500",
                      textAlign: "center",
                    }}
                  >
                    HD
                  </Text>
                </TouchableOpacity>

                {/* 3 nút bày tỏ cảm xúc */}
                <View style={styles.reactionContainer}>
                  <TouchableOpacity style={styles.reactionButton}>
                    <AntDesign name="like1" size={20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.reactionButton}>
                    <AntDesign name="heart" size={20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.reactionButton}>
                    <AntDesign name="star" size={20} color="white" />
                  </TouchableOpacity>
                </View>

                {/* Nút chuyển tiếp tin nhắn */}
                <TouchableOpacity style={styles.forwardButton}>
                  <Entypo name="forward" size={25} color="black" />
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        )}

        {/** Modal transfer message */}
        {showModalTransferMessage && (
          <ModalTransferMessage
            visible={showModalTransferMessage}
            selectedMessage={messageTransfer}
            userId={user.userID}
            onCloseModal={() => setShowModalTransferMessage(false)}
            handleSendMessage={(message, arrSelectedId, seletedMessage) => {
              if (arrSelectedId.length <= 0) {
                Alert.alert(
                  "Thông báo",
                  "Vui lòng chọn đối tượng chuyển tiếp tin nhắn"
                );
                return;
              } else {
                arrSelectedId.forEach((item) => {
                  const timeNow = new Date().toISOString();
                  const messagePayloadNew = {
                    userID: user.userID,
                    time: timeNow,
                    chatID: item,
                    content: message,
                    phoneSender: user.phone,
                    type: "text",
                    token: userParsed.accessToken,
                    replyMessageID:
                      messageReply != null ? messageReply.messageID : "",
                  };
                  const messagePayloadSelected = {
                    userID: user.userID,
                    time: timeNow,
                    chatID: item,
                    content: seletedMessage.content,
                    phoneSender: user.phone,
                    type: seletedMessage.type,
                    token: userParsed.accessToken,
                    replyMessageID:
                      messageReply != null ? messageReply.messageID : "",
                  };
                  if (message)
                    socket.emit("sent message", messagePayloadSelected);
                  if (seletedMessage)
                    socket.emit("sent message", messagePayloadNew);
                });
                setShowModalTransferMessage(false);
              }
            }}
          />
        )}

        {/** Modal pin message */}
        {showPinModal && (
          <PinMessageModal
            visible={showPinModal}
            onClose={handleCloseModal}
            pinnedMessages={arrMessagePinRedux}
            onPressMessage={handleRemovePinMessage}
          />
        )}

        {/* Modal ai thả tim */}

        {reactorsModalVisible && selectedMessageForReaction && (
          <Modal
            transparent
            visible={reactorsModalVisible}
            animationType="slide"
            onRequestClose={() => setReactorsModalVisible(false)}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "flex-end",
                backgroundColor: "rgba(0, 0, 0, 0.5)",
              }}
            >
              <View
                style={{
                  backgroundColor: "white",
                  padding: 16,
                  borderTopLeftRadius: 10,
                  borderTopRightRadius: 10,
                  width: "100%",
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "bold",
                    marginBottom: 12,
                    textAlign: "center",
                  }}
                >
                  Đã thả tim
                </Text>

                {messageReactors.length > 0 ? (
                  <FlatList
                    data={selectedMessageForReaction?.reactions ?? []}
                    keyExtractor={(item, index) =>
                      item.userID?.toString() || index.toString()
                    }
                    renderItem={({ item }) => (
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingVertical: 8,
                          width: "100%",
                          justifyContent: "space-between",
                        }}
                      >
                        <View
                          style={{ flexDirection: "row", alignItems: "center" }}
                        >
                          <View
                            style={{
                              width: 30,

                              height: 30,

                              borderRadius: 15,

                              overflow: "hidden",

                              marginRight: 12,

                              justifyContent: "center",

                              alignItems: "center",

                              backgroundColor: "#f0f0f0",
                            }}
                          >
                            {item.avatar ? (
                              <Image
                                source={{ uri: item.avatar }}
                                style={{ width: 30, height: 30 }}
                              />
                            ) : (
                              <Text
                                style={{
                                  fontSize: 12,
                                  fontWeight: "bold",
                                  color: "#333",
                                }}
                              >
                                {item.name
                                  ? item.name.charAt(0).toUpperCase()
                                  : ""}
                              </Text>
                            )}
                          </View>

                          <Text style={{ fontSize: 16 }}>{item.name}</Text>
                        </View>

                        <View>
                          {item.userID === user.userID && (
                            <TouchableOpacity
                              onPress={() =>
                                handleUnreactMessage(
                                  selectedMessageForReaction?.messageID
                                )
                              }
                            >
                              <Text
                                style={{
                                  color: "red",
                                  fontWeight: "bold",
                                  fontSize: 16,
                                }}
                              >
                                X
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    )}
                  />
                ) : (
                  <Text
                    style={{
                      textAlign: "center",
                      color: "#777",
                      marginTop: 10,
                    }}
                  >
                    Chưa có ai thả tim tin nhắn này.
                  </Text>
                )}

                <TouchableOpacity
                  onPress={() => setReactorsModalVisible(false)}
                  style={{
                    marginTop: 15,
                    alignItems: "center",
                    paddingVertical: 10,
                  }}
                >
                  <Text style={{ color: "blue", fontWeight: "bold" }}>
                    Đóng
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        )}

        <StatusBar style="auto" />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e4e8f3", position: "relative" },
  headerContainer: {
    width: "100%",
    height: Platform.OS === "ios" ? 95 : 60,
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
  chatList: { padding: 8, position: "relative" },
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
    justifyContent: "center",
    alignItems: "center",
    paddingTop: "100%",
    width: "100%",
  },
  defaultMessage: {
    borderRadius: 10,
    backgroundColor: "#ffffff",
    elevation: 2,
    width: "85%",
    height: 170,
  },
  defaultImage: {
    width: "100%",
    height: 100,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    marginBottom: 10,
    objectFit: "cover",
  },
  userName: {
    fontWeight: "bold",
    fontSize: 15,
    marginTop: 5,
    marginBottom: 2,
  },
  subMessage: {
    fontSize: 13,
    color: "#666",
  },
  requestContainer: {
    width: "100%",
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    position: "absolute",
    top: 95,
    flexDirection: "row",
    gap: 10,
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
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 10,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    width: "100%",
    // paddingBottom: Platform.OS === 'ios' ? 15 : 0,
    paddingTop: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 5,
    paddingHorizontal: 10,
    color: "#333",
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
    fontSize: 15,
    color: "#666",
    alignSelf: "flex-start",
    borderRadius: 12,
    maxWidth: "60%",
    backgroundColor: "transparent",
    paddingLeft: 15,
  },
  modalOverlay: {
    position: "absolute",
    zIndex: 0,
    left: 0,
    right: 0,
    top: 65,
    backgroundColor: "white",
    borderWidth: 0.5,
    borderColor: "#ccc",
  },
  attachmentModal: {
    height: 300,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  modalContent: {
    paddingBottom: 15,
    height: "100%",
    width: "100%",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
    width: "100%",
    height: "33%",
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
    height: 300,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  recordingText: {
    textAlign: "center",
    fontSize: 16,
    color: "#333",
  },
  microphoneButton: {
    width: 90,
    height: 90,
    backgroundColor: "#007AFF",
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  switchLabel: {
    fontSize: 14,
    color: "#666",
  },
  shiftUp: {
    marginBottom: 280,
  },
  imageModalContainer: {
    height: 300,
    backgroundColor: "#e7e7e7",
  },
  stickerContainer: {
    height: 300,
  },
  stickerCategoryScroll: {
    width: "100%",
    height: 35,
    paddingHorizontal: 10,
    flexDirection: "row",
    gap: 10,
  },
  stickerCategoryItem: {
    width: 30,
    height: 30,
    borderRadius: 10,
  },
  stickerListContainer: {
    flex: 1,
    padding: 10,
    backgroundColor: "white",
  },
  stickerItem: {
    flex: 1,
    margin: 5,
    alignItems: "center",
  },
  stickerImage: {
    width: 60,
    height: 60,
    resizeMode: "contain",
  },
  selectedStickerCategoryItem: {
    backgroundColor: "#007AFF",
  },
  imageMessageContainer: {
    backgroundColor: "#E5F6FF",
    padding: 5,
    borderRadius: 10,
    maxWidth: "80%",
    alignItems: "flex-start",
  },
  chooseImageButton: {
    backgroundColor: "#E5F6FF",
    padding: 10,
    borderRadius: 50,
    margin: 5,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  overlayTop: {
    position: "absolute",
    top: 0,
    height: 100,
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    padding: 10,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    zIndex: 1,
  },
  goBackButton: {
    padding: 10,
    width: "10%",
  },
  senderInfo: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  timeSent: {
    color: "white",
    fontSize: 14,
  },
  downloadButton: {
    padding: 10,
  },
  overlayBottom: {
    position: "absolute",
    bottom: 0,
    height: 100,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
  },
  reactionContainer: {
    flexDirection: "row",
    gap: 10,
    width: "80%",
    justifyContent: "center",
    alignItems: "center",
  },
  reactionButton: {
    padding: 10,
    backgroundColor: "rgba(0, 0, 0, 0.)",
    borderRadius: 30,
    borderWidth: 0.5,
    borderColor: "white",
  },
  forwardButton: {
    backgroundColor: "rgba(0, 0, 0, 0.)",
    padding: 7,
    borderRadius: 50,
    backgroundColor: "rgb(255, 255, 255)",
  },
  documentMessageContainer: {
    backgroundColor: "#E5F6FF",
    padding: 10,
    borderRadius: 10,
    alignItems: "flex-start",
    maxWidth: "80%",
  },
  myMessage: {
    backgroundColor: "#D1EEFC",
    borderRadius: 10,
    padding: 10,
  },
  otherMessage: {
    backgroundColor: "#F1F1F1",
    borderRadius: 10,
    padding: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 2,
    margin: 10,
    position: "absolute",
    top: 0,
  },
  icon: {
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  messageText: {
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
  },
  senderText: {
    fontSize: 14,
    color: "#777",
    marginTop: 2,
  },
  likeButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2E89FF",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  likeText: {
    color: "#2E89FF",
    fontWeight: "600",
    marginRight: 2,
  },
  /** view popup message pin*/
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 2,
    margin: 10,
  },
  icon: {
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  messageText: {
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
  },
  senderText: {
    fontSize: 14,
    color: "#777",
    marginTop: 2,
  },
  likeButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2E89FF",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  likeText: {
    color: "#2E89FF",
    fontWeight: "600",
    marginRight: 2,
  },
  background: {
    flex: 1,
  },
});

export default ChatScreen;
