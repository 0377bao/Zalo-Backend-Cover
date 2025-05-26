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
  updateMessageReactions,
  switchLeaderGroup,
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
    return `${hour}:${minutes > 10 ? minutes : `0${minutes}`}`;
  };

  // init socket
  const socket = useSocket();

  const handleUpdateMemberWhenNotify = (notify) => {
    const messageOne = "đã thêm";
    const messageTwo = "đã xóa";
    const messageThree = "đã phê duyệt";
    const messageFour = "đã rời khỏi nhóm";
    const messageFive = "đã chuyển quyền nhóm trưởng cho";

    if (notify.content.includes(messageFive)){
      dispatch(switchLeaderGroup({ phoneLeader: notify.phoneLeader.phone, chatId: item.chatID }));
      console.log("Chuyển quyền trưởng nhóm:", notify.phoneLeader.phone);
    }

    if (
      notify.content.includes(messageOne) ||
      notify.content.includes(messageTwo) ||
      notify.content.includes(messageThree) ||
      notify.content.includes(messageFour)
    ) {
      console.log("Vào cập nhật thành viên khi có notify");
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
        handleUpdateMemberWhenNotify(message);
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

  // khi nhắn tin hoặc có tin nhắn mới thì cuộn xuống dưới
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

  // Thêm cờ kiểm soát việc cuộn xuống tự động
  const [shouldAutoScrollToBottom, setShouldAutoScrollToBottom] =
    useState(true);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setKeyboardVisible(true);
        if (shouldAutoScrollToBottom) scrollToBottom();
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setKeyboardVisible(false);
        if (shouldAutoScrollToBottom) scrollToBottom();
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, [shouldAutoScrollToBottom]);

  useLayoutEffect(() => {
    if (!keyboardVisible && shouldAutoScrollToBottom) {
      scrollToBottom();
    }
  }, [messages, keyboardVisible, shouldAutoScrollToBottom]);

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
      alert("Bạn cần cấp quyền truy cập ảnh và video.");
      return;
    }

    try {
      const media = await MediaLibrary.getAssetsAsync({
        mediaType: ["photo", "video"],
        first: 30,
        sortBy: MediaLibrary.SortBy.creationTime,
      });

      const files = await Promise.all(
        media.assets.map(async (asset) => {
          try {
            const assetInfo = await MediaLibrary.getAssetInfoAsync(asset.id);

            // ⚠️ Dùng asset.uri làm mặc định (luôn có giá trị)
            let uri = assetInfo.localUri || asset.uri;

            // ✅ Nếu là video, chỉ sử dụng trực tiếp URI nếu không phải file://
            if (
              asset.mediaType === "video" &&
              (!uri || !uri.startsWith("file://"))
            ) {
              console.warn("⚠️ Bỏ qua video không hỗ trợ:", uri);
              return null;
            }

            // ✅ Nếu là video hợp lệ: sao chép nếu cần
            if (asset.mediaType === "video") {
              const fileName = uri.split("/").pop();
              const targetUri = FileSystem.documentDirectory + fileName;

              const fileInfo = await FileSystem.getInfoAsync(targetUri);
              if (!fileInfo.exists) {
                await FileSystem.copyAsync({
                  from: uri,
                  to: targetUri,
                });
              }

              uri = targetUri;
            }

            return {
              id: asset.id,
              uri,
              image: uri,
              type: asset.mediaType,
              duration: asset.duration || 0,
            };
          } catch (err) {
            console.error("❌ Lỗi asset:", err);
            return null;
          }
        })
      );

      const filtered = files.filter((f) => f && f.uri);
      console.log("✅ Đã load", filtered.length, "ảnh/video");
      setImageData(filtered);
    } catch (err) {
      console.error("❌ loadAllImages tổng lỗi:", err);
      alert("Không thể tải ảnh/video.");
    }
  };

  const sendSelectedImages = () => {
    // isSelectedImage.forEach((media) => {
    //   console.log(`[Selected] ${media.type}: ${media.uri}`);
    // });
    if (isSelectedImage.length === 1) {
      const item = isSelectedImage[0];
      const type = item.type === "photo" ? "image" : "file";

      const formData = new FormData();

      formData.append("file", {
        uri: item.image,
        name: type == "image" ? "photo.jpg" : "video.mp4",
        type: type == "image" ? "image/jpg" : "video/.mp4",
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
              type: type,
              text: res.data.fileUrl,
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
      let arrImageContent = [];
      (async () => {
        const arrImageCallApi = await Promise.all(
          isSelectedImage.map((itemImage) => {
            const type = itemImage.type === "photo" ? "image" : "file";
            const formData = new FormData();
            formData.append("file", {
              uri: itemImage.image,
              name: type == "image" ? "photo.jpg" : "video.mp4",
              type: type == "image" ? "image/jpg" : "video/.mp4",
            });

            return axios.post(
              `${BASE_URL}/storage-service/api/file/post-file`,
              formData,
              {
                headers: {
                  "Content-Type": "multipart/form-data",
                },
              }
            );
          })
        );
        arrImageCallApi.map((item) => arrImageContent.push(item.data.fileUrl));
        if (arrImageContent.length > 0) {
          sendMessageViaSocket({
            type: "image",
            text: arrImageContent.toString().replaceAll(",", ";"),
          });
        }
      })();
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
  const [reactorsModalVisible, setReactorsModalVisible] = useState(false);
  const [messageReactors, setMessageReactors] = useState([]);
  const [selectedMessageForReaction, setSelectedMessageForReaction] =
    useState(null);

  const handleReactToMessage = (emoji) => {
    socket.emit("react message", {
      userID: user.userID,
      chatID: selectedMessage.chatID,
      phoneSender: user.phone,
      messageID: selectedMessage.messageID,
      token: userParsed?.accessToken,
    });

    const newReaction = {
      userID: user.userID,
      name: user.fullName || user.name || "Bạn",
      avatar: user.avatar || null,
    };

    const updatedMessages = messages.map((msg) => {
      if (msg.messageID === selectedMessage?.messageID) {
        const reactions = [
          ...(msg.reactions?.filter((r) => r.userID !== user.userID) || []),
          newReaction,
        ];

        // Cập nhật redux
        dispatch(
          updateMessageReactions({
            chatID: msg.chatID,
            messageID: msg.messageID,
            reactions,
            currentUserID: user.userID,
          })
        );

        return {
          ...msg,
          reaction: emoji,
          hasReacted: true,
          reactions,
        };
      }
      return msg;
    });

    setMessages(updatedMessages);
    console.log("Đã gửi emoji");
  };

  // Lắng nghe sự kiện react emoji từ server
  useEffect(() => {
    if (!socket) return;

    const handleReact = ({ message }) => {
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

            // Cập nhật redux
            dispatch(
              updateMessageReactions({
                chatID: msg.chatID,
                messageID: msg.messageID,
                reactions: updatedMsg.reactions,
                currentUserID: user.userID,
              })
            );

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
    };

    socket.on("Has message been reacted", handleReact);

    return () => {
      socket.off("Has message been reacted", handleReact);
    };
  }, [socket, reactorsModalVisible, selectedMessageForReaction]);

  // Lưu trạng thái reactions vào AsyncStorage khi messages thay đổi
  useEffect(() => {
    const saveReactionsToStorage = async () => {
      try {
        const messagesToSave = messages.map((msg) => ({
          messageID: msg.messageID,
          hasReacted: msg.hasReacted,
          reactions: msg.reactions,
        }));
        const raw = await AsyncStorage.getItem("messageReactionsStatus");
        const storedReactions = raw ? JSON.parse(raw) : [];

        const merged = [...storedReactions];

        // Gộp các message mới với message cũ (bỏ trùng messageID)
        messagesToSave.forEach((newMsg) => {
          const index = merged.findIndex(
            (m) => m.messageID === newMsg.messageID
          );
          if (index !== -1) {
            merged[index] = newMsg;
          } else {
            merged.push(newMsg);
          }
        });

        await AsyncStorage.setItem(
          "messageReactionsStatus",
          JSON.stringify(merged)
        );
      } catch (error) {
        console.error("Lỗi khi lưu trạng thái reaction:", error);
      }
    };

    saveReactionsToStorage();
  }, [messages]);

  // Đọc trạng thái reactions từ AsyncStorage khi vào lại Chat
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
                    hasReacted: storedItem.reactions?.some(
                      (r) => r.userID === user.userID
                    ),
                    reactions: storedItem.reactions || [],
                  }
                : msg;
            });
            return updatedMessages;
          });
        }
      } catch (error) {
        console.error("Lỗi khi tải trạng thái reaction:", error);
      }
    };

    loadReactionsStatus();
  }, []);

  // Thu hồi emoji
  const handleUnreactMessage = (message) => {
    socket.emit("un react message", {
      userID: user.userID,
      chatID: message.chatID,
      phoneSender: user.phone,
      messageID: message.messageID,
      token: userParsed?.accessToken,
    });

    const updatedMessages = messages.map((msg) => {
      if (msg.messageID === message.messageID) {
        const updatedReactions =
          msg.reactions?.filter((r) => r.userID !== user.userID) || [];

        // Cập nhật redux
        dispatch(
          updateMessageReactions({
            chatID: msg.chatID,
            messageID: msg.messageID,
            reactions: updatedReactions,
            currentUserID: user.userID,
          })
        );

        return {
          ...msg,
          hasReacted: updatedReactions.length > 0,
          reactions: updatedReactions,
          reaction:
            updatedReactions.length > 0
              ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
              : null,
        };
      }
      return msg;
    });

    setMessages(updatedMessages);
    console.log("Đã thu hồi emoji");
  };

  // Lắng nghe sự kiện unreact từ server
  useEffect(() => {
    if (!socket) return;

    const handleUnreact = ({ message }) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) => {
          if (msg.messageID === message.messageID) {
            const newReactions = message.phoneMemberReact ?? [];

            const updatedMsg = {
              ...msg,
              reactions: newReactions,
              hasReacted: newReactions.some((r) => r.userID === user.userID),
              reaction:
                newReactions.length > 0
                  ? require("../../../assets/img/Icon/red-heart-svgrepo-com.png")
                  : null,
            };

            // Cập nhật redux
            dispatch(
              updateMessageReactions({
                chatID: msg.chatID,
                messageID: msg.messageID,
                reactions: updatedMsg.reactions,
                currentUserID: user.userID,
              })
            );

            if (
              reactorsModalVisible &&
              selectedMessageForReaction?.messageID === message.messageID
            ) {
              setSelectedMessageForReaction((prev) => ({
                ...prev,
                reactions: newReactions,
              }));
              setMessageReactors(newReactions);

              if (newReactions.length === 0) {
                setReactorsModalVisible(false);
              }
            }

            return updatedMsg;
          }
          return msg;
        })
      );
    };

    socket.on("Has message been un reacted", handleUnreact);

    return () => {
      socket.off("Has message been un reacted", handleUnreact);
    };
  }, [socket, reactorsModalVisible, selectedMessageForReaction]);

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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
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
                      item.messageID === highlightedMessageId &&
                        styles.highlightedMessage,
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
                        {item.messageID === highlightedMessageId ? (
                          <Text>
                            {item.content
                              .split(
                                new RegExp(`(${searchMessageInput})`, "gi")
                              )
                              .map((part, index) => (
                                <Text
                                  key={index}
                                  style={
                                    part.toLowerCase() ===
                                    searchMessageInput.toLowerCase()
                                      ? { backgroundColor: "#ffff99" }
                                      : {}
                                  }
                                >
                                  {part}
                                </Text>
                              ))}
                          </Text>
                        ) : (
                          <Text>{item.content}</Text>
                        )}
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
                      item.messageID === highlightedMessageId &&
                        styles.highlightedMessage,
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
                        {item.messageID === highlightedMessageId ? (
                          <Text>
                            {item.content
                              .split(
                                new RegExp(`(${searchMessageInput})`, "gi")
                              )
                              .map((part, index) => (
                                <Text
                                  key={index}
                                  style={
                                    part.toLowerCase() ===
                                    searchMessageInput.toLowerCase()
                                      ? { backgroundColor: "#ffff99" }
                                      : {}
                                  }
                                >
                                  {part}
                                </Text>
                              ))}
                          </Text>
                        ) : (
                          <Text>{item.content}</Text>
                        )}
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
            ) : item.type === "image" && item.content.split(";").length == 1 ? (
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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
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
            ) : item.type === "image" && item.content.split(";").length > 1 ? (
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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
                      style={{ width: 30, height: 30, borderRadius: 15 }}
                    />
                  </View>
                  <TouchableOpacity
                    style={{
                      alignItems:
                        item.phoneSender.userID === user.userID
                          ? "flex-start"
                          : "flex-end",
                      marginVertical: 5,
                      backgroundColor: "white",
                      borderRadius: 10,
                    }}
                    onLongPress={() => openPopup(item)}
                  >
                    <FlatList
                      key={3}
                      style={{
                        flexWrap: "wrap",
                        maxWidth: 250,
                        padding: 5,
                        backgroundColor: "cyan",
                      }}
                      data={item.content.split(";")}
                      renderItem={({ item: media }) => (
                        <TouchableOpacity
                          style={{ margin: 4 }}
                          onPress={() => {
                            const allMedia = item.content.split(";");
                            const currentIndex = allMedia.findIndex(
                              (m) => m === media
                            );
                            setGroupPreviewImages(
                              allMedia.map((photo) => ({
                                type: "photo",
                                uri: photo,
                                timestamp: new Date().toISOString(),
                              }))
                            );
                            setGroupPreviewIndex(
                              currentIndex >= 0 ? currentIndex : 0
                            );
                            setGroupPreviewVisible(true);
                          }}
                        >
                          <Image
                            source={{ uri: media }}
                            style={{
                              width: 70,
                              height: 70,
                              borderRadius: 8,
                            }}
                          />
                        </TouchableOpacity>
                      )}
                      keyExtractor={(item, index) => index}
                      scrollEnabled={false}
                      numColumns={3}
                    />
                    <Text
                      style={{
                        fontSize: 12,
                        color: "gray",
                        marginTop: 5,
                        right: 10
                      }}
                    >
                      {formatUTC7(item.time)}
                    </Text>
                  </TouchableOpacity>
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
                    backgroundColor: "white",
                    borderRadius: 10,
                  }}
                  onLongPress={() => openPopup(item)}
                >
                  <FlatList
                    key={3}
                    style={{
                      flexWrap: "wrap",
                      maxWidth: 250,
                      padding: 5,
                      backgroundColor: "cyan",
                    }}
                    data={item.content.split(";")}
                    renderItem={({ item: media }) => (
                      <TouchableOpacity
                        style={{ margin: 4 }}
                        onPress={() => {
                          const allMedia = item.content.split(";");
                          const currentIndex = allMedia.findIndex(
                            (m) => m === media
                          );
                          setGroupPreviewImages(
                            allMedia.map((photo) => ({
                              type: "photo",
                              uri: photo,
                              timestamp: new Date().toISOString(),
                            }))
                          );
                          setGroupPreviewIndex(
                            currentIndex >= 0 ? currentIndex : 0
                          );
                          setGroupPreviewVisible(true);
                        }}
                      >
                        <Image
                          source={{ uri: media }}
                          style={{
                            width: 70,
                            height: 70,
                            borderRadius: 8,
                          }}
                        />
                      </TouchableOpacity>
                    )}
                    keyExtractor={(item, index) => index}
                    scrollEnabled={false}
                    numColumns={3}
                  />
                  {/* {item.content.split(";").map((media, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          const allMedia = item.content.split(";");
                          const currentIndex = allMedia.findIndex(
                            (m) => m === media
                          );
                          setGroupPreviewImages(
                            allMedia.map((photo) => ({
                              type: 'photo', 
                              uri: photo,
                              timestamp: new Date().toISOString(),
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
                            source={{ uri: media }}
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
                        <Image
                          source={{ uri: media }}
                          style={{
                            width: 70,
                            height: 70,
                            borderRadius: 8,
                          }}
                        />
                      </TouchableOpacity>
                    ))} */}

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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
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
                    maxWidth: "100%",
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
                      source={{
                        uri:
                          item.phoneSender.avatar ||
                          "https://th.bing.com/th/id/OIP.i9qU0qw_tSBeefYL8FBXgAHaHa?rs=1&pid=ImgDetMain",
                      }}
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
                        maxWidth: "90%",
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
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: -10,
                  alignSelf:
                    item.phoneSender.userID !== user.userID
                      ? "flex-end"
                      : "flex-start",
                  marginLeft: item.phoneSender.userID !== user.userID ? 36 : 0,
                  marginRight: item.phoneSender.userID === user.userID ? 6 : 0,
                  backgroundColor: "white",
                  width: 45,
                  height: 24,
                  justifyContent: "center",
                  borderRadius: 12,
                }}
              >
                <Image
                  source={require("../../../assets/img/Icon/red-heart-svgrepo-com.png")}
                  style={{ width: 20, height: 20 }}
                />
                {item.reactions && item.reactions.length > 0 && (
                  <Text
                    style={{
                      fontSize: 14,
                      marginLeft: 4,
                      fontWeight: "bold",
                      color: "#333",
                    }}
                  >
                    {item.reactions.length}
                  </Text>
                )}
              </View>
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

  // Tìm kiếm tin nhắn
  const [isSearchMessageVisible, setIsSearchMessageVisible] = useState(false);
  const [searchMessageInput, setSearchMessageInput] = useState("");
  const searchAnim = useRef(new Animated.Value(0)).current;
  // Focus vào textInput header
  const searchInputRef = useRef(null);

  // Lưu trữ kết quả tìm kiếm vào index
  const [searchResults, setSearchResults] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(1);

  // Hàm cuộn đến tin nhắn được tìm thấy và hightlight nó
  const [highlightedMessageId, setHighlightedMessageId] = useState(null);

  const showSearchHeader = () => {
    setIsSearchMessageVisible(true);
    Animated.timing(searchAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    });
  };

  const hideSearchHeader = () => {
    Animated.timing(searchAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsSearchMessageVisible(false);
    });
  };

  const searchMessage = async () => {
    // console.log("Chat ID:", item.chatID);
    // console.log("User ID:", user.userID);
    // console.log("Search input:", searchMessageInput);
    // console.log("Access Token:", userParsed.accessToken);
    const allResults = [];
    let skip = 0;
    let hasMore = true;
    const pageSize = 10;

    try {
      while (hasMore) {
        console.log(userParsed.accessToken);
        const response = await axiosConfig(userParsed.accessToken).post(
          `/chat-service/api/message/search-message/${user.userID}`,
          {
            chatID: item.chatID,
            phoneSender: user.phone,
            content: searchMessageInput,
            skipItem: skip,
          }
        );

        console.log(response.data);

        const currentResults = response.data.data || [];

        allResults.push(...currentResults);

        if (currentResults.length < pageSize) {
          hasMore = false;
        } else {
          skip += pageSize;
        }
      }
      const visibleMessageIds = messages.map((m) => m.messageID);
      const filteredResult = allResults.filter((result) =>
        visibleMessageIds.includes(result.messageID)
      );

      console.log("🔍 Tìm được tất cả:", allResults.length, "tin nhắn");
      setSearchResults(filteredResult);
      if (filteredResult.length > 0) {
        setCurrentIndex(1);
        scrollToMessageById(filteredResult[0].messageID);
      }
    } catch (error) {
      console.error("❌ Lỗi khi tìm kiếm toàn bộ tin nhắn:", error);
    }
  };

  // Tự động gọi API search message khi nhập vào ô tìm kiếm
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchMessageInput.trim() !== "") {
        searchMessage();
      }
    }, 300);

    // hủy timeout cũ nếu user tiếp tục gõ
    return () => clearTimeout(delayDebounce);
  }, [searchMessageInput]);

  const scrollToMessageById = (targetMessageId) => {
    const index = messages.findIndex(
      (msg) => msg.messageID === targetMessageId
    );
    if (index !== -1 && flatListRef.current) {
      flatListRef.current.scrollToIndex({
        index,
        animated: true,
        viewPosition: 0.5,
      });
      setHighlightedMessageId(targetMessageId);
      setTimeout(() => {
        setHighlightedMessageId(null);
      }, 2000); // Bỏ highlight sau 2s
    } else {
      console.warn("Không tìm thấy tin nhắn với ID:", targetMessageId);
    }
  };

  // Hiệu ứng cuộn đến tin nhắn được tìm thấy khi currentIndex thay đổi
  useEffect(() => {
    if (searchResults.length > 0) {
      const selectedMessage = searchResults[currentIndex - 1];
      if (!selectedMessage) return;

      scrollToMessageById(selectedMessage.messageID);
    }
  }, [currentIndex]);

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header */}
        <View>
          {/* Header mặc định */}
          <Animated.View
            style={[
              styles.headerContainer,
              {
                opacity: searchAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0],
                }),
                transform: [
                  {
                    translateY: searchAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -20],
                    }),
                  },
                ],
                position: "absolute",
                width: "100%",
              },
            ]}
            pointerEvents={isSearchMessageVisible ? "none" : "auto"}
          >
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
                          });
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
                      : item?.name || "Người dùng Zalo"}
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
                    navigation.navigate("Calling", {
                      item: fromUser,
                      pc: pc,
                    });
                  }
                }}
              >
                <Feather name="phone" size={24} color="white" />
              </TouchableOpacity>
              <TouchableOpacity onPress={showSearchHeader}>
                <Feather name="search" size={24} color="white" />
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
                        });
                  }
                }}
              >
                <Feather name="list" size={24} color="white" />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Header tìm kiếm */}
          <Animated.View
            style={[
              styles.headerSearchContainer,
              {
                opacity: searchAnim,
                transform: [
                  {
                    translateY: searchAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
            pointerEvents={isSearchMessageVisible ? "auto" : "none"}
          >
            {/* Nút back */}
            <TouchableOpacity onPress={hideSearchHeader}>
              <AntDesign name="left" size={20} color="black" />
            </TouchableOpacity>

            {/* TextInput Search */}
            <View style={styles.searchMessageInput}>
              <TextInput
                style={styles.inputSearch}
                ref={searchInputRef}
                placeholder="Tìm tin nhắn văn bản"
                placeholderTextColor="#999"
                value={searchMessageInput}
                onChangeText={(text) => setSearchMessageInput(text)}
              />
              <AntDesign
                name="search1"
                style={{ position: "absolute", left: 10, top: 17 }}
                size={15}
              />
            </View>
          </Animated.View>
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
                  {arrMessagePinRedux[0].type == "image" &&
                  arrMessagePinRedux[0].content.split(";").length == 1 ? (
                    <Image
                      source={{
                        uri: arrMessagePinRedux[0].content,
                      }}
                      style={{ width: 40, height: 40, marginBottom: 4 }}
                    />
                  ) : arrMessagePinRedux[0].type == "image" &&
                    arrMessagePinRedux[0].content.split(";").length > 1 ? (
                    <View style={{ flexDirection: "row", columnGap: 4 }}>
                      {arrMessagePinRedux[0].content.split(";").map((child, index) => {
                        // 4 is maximum image render
                        if (index <= 3)
                          return (
                            <Image
                              key={index}
                              source={{ uri: child }}
                              style={{ width: 40, height: 40 }}
                            />
                          );
                        else if (index == item.content.split(";").length - 1) {
                          return (
                            <View
                              key={index}
                              style={{
                                width: 40,
                                height: 40,
                                backgroundColor: "#ccc",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Text style={{ fontSize: 14, fontWeight: 500 }}>
                                +{item.content.split(";").length - 4}
                              </Text>
                            </View>
                          );
                        }
                      })}
                    </View>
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
                // onContentSizeChange={() =>
                //   flatListRef.current.scrollToEnd({ animated: true })
                // }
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

        {isSearchMessageVisible ? (
          <View
            style={[
              styles.searchResultContainer,
              { height: keyboardVisible ? 55 : 70 },
            ]}
          >
            <View style={styles.searchResultText}>
              <Text>
                Kết quả thứ {currentIndex}/{searchResults.length}
              </Text>
            </View>
            <View style={styles.searchResultButton}>
              <TouchableOpacity
                onPress={() => {
                  if (searchResults.length === 0) return;
                  setCurrentIndex((prev) =>
                    prev < searchResults.length ? prev + 1 : 1
                  );
                }}
              >
                <AntDesign name="up" size={20} color="#666" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  if (searchResults.length === 0) return;
                  setCurrentIndex((prev) =>
                    prev > 1 ? prev - 1 : searchResults.length
                  );
                }}
              >
                <AntDesign name="down" size={20} color="#666" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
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
                otherStyle={{
                  top: messageReply.type == "image" || messageReply.type == "file" ? -78 : -61,
                }}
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

            {/* Các modal ngoài */}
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
                          <Icon
                            name="alarm-outline"
                            size={30}
                            color="#FC5C65"
                          />
                          <Text style={styles.optionText}>Nhắc hẹn</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon
                            name="flash-outline"
                            size={30}
                            color="#007AFF"
                          />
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
                          <Icon
                            name="cloud-outline"
                            size={30}
                            color="#4B7BEC"
                          />
                          <Text style={styles.optionText}>Cloud của tôi</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon
                            name="wallet-outline"
                            size={30}
                            color="#8854D0"
                          />
                          <Text style={styles.optionText}>
                            Gửi số tài khoản
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={styles.row}>
                        <TouchableOpacity style={styles.option}>
                          <Icon name="logo-github" size={30} color="#26de81" />
                          <Text style={styles.optionText}>@GIF</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.option}>
                          <Icon
                            name="brush-outline"
                            size={30}
                            color="#FC5C65"
                          />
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
                            {(recordingDuration % 60)
                              .toString()
                              .padStart(2, "0")}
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
        )}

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
                  <View
                    key={emoji}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginHorizontal: 10,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => {
                        handleReactToMessage(emoji);
                        closePopup();
                      }}
                    >
                      <Image source={emoji} style={{ width: 30, height: 30 }} />
                    </TouchableOpacity>

                    {/* Nút thu hồi nếu user đã react */}
                    {selectedMessage?.reactions?.some(
                      (r) => r.userID === user.userID
                    ) && (
                      <TouchableOpacity
                        onPress={() => {
                          handleUnreactMessage(selectedMessage);
                          closePopup();
                        }}
                        style={{
                          marginLeft: 6,
                          backgroundColor: "#eee",
                          borderRadius: 8,
                          paddingHorizontal: 6,
                        }}
                      >
                        <MaterialCommunityIcons
                          name="undo"
                          size={18}
                          color="#f44"
                        />
                      </TouchableOpacity>
                    )}
                  </View>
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

        <StatusBar style="auto" />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#e4e8f3", position: "relative" },
  headerSearchContainer: {
    width: "100%",
    height: Platform.OS === "ios" ? 95 : 60,
    backgroundColor: "#f0f0f0",
    justifyContent: "space-between",
    padding: 10,
    alignItems: "center",
    flexDirection: "row",
  },
  searchMessageInput: {
    width: "90%",
    height: 50,
    // backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
  },
  inputSearch: {
    width: "100%",
    height: 40,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 30,
    borderWidth: 0.5,
    borderColor: "#ccc",
    fontSize: 15,
  },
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
  searchResultContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 10,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    width: "100%",
    // paddingBottom: Platform.OS === 'ios' ? 15 : 0,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  searchResultText: {
    width: "50%",
    fontSize: 16,
    justifyContent: "center",
    alignItems: "center",
    height: 40,
    overflow: "hidden",
  },
  searchResultButton: {
    width: "25%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    height: 40,
    alignItems: "center",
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
    maxWidth: "90%",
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
  highlightedMessage: {
    backgroundColor: "cyan",
    borderColor: "#f1c40f",
    borderWidth: 2,
  },
});

export default ChatScreen;



