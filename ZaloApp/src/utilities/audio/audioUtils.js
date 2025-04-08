import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

export const getPermissions = async () => {
  const { status } = await Audio.requestPermissionsAsync();
  console.log("Microphone permission status:", status);
  if (status !== "granted") {
    console.error("Permission to access microphone was denied");
    return false;
  }
  return true;
};

export const formatDuration = (durationInSeconds) => {
  const minutes = Math.floor(durationInSeconds / 60);
  const seconds = durationInSeconds % 60;
  const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const formattedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;
  return `${formattedMinutes}:${formattedSeconds}`;
};

export const startRecording = async (
  getPermissions,
  recordingIntervalRef,
  setRecordingDuration,
  setIsRecording,
  setRecording,
  setRecordingStartTime,
  recording
) => {
  try {
    if (!(await getPermissions())) { return; }

    if (recording) {
      console.warn("Đang có một bản ghi âm chưa dừng, hãy thử lại!");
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

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      staysActiveInBackground: true,
    });

    const newRecording = new Audio.Recording();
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
        extension: ".caf",
        outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_LINEARPCM,
        audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
        sampleRate: 44100,
        numberOfChannels: 1,
        bitRate: 64000,
        linearPCMBitDepth: 16,
        linearPCMIsBigEndian: false,
        linearPCMIsFloat: false,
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

export const stopRecording = async (
  recording,
  recordingIntervalRef,
  setIsRecording,
  setRecording,
  setRecordingDuration,
  setRecordingStartTime,
  setMessages,
  setSound
) => {
  try {
    if (!recording) return;
    setIsRecording(false);

    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }

    const status = await recording.getStatusAsync();
    console.log("Before stopping, recording status:", status);

    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    console.log("Recording stopped and stored at", uri);

    const fileExists = await FileSystem.getInfoAsync(uri);
    console.log("File exists:", fileExists.exists);

    setRecording(null);
    setRecordingDuration(0);

    const endTime = Date.now();
    const duration = Math.floor((endTime - recordingStartTime) / 1000);
    const formattedDuration = formatDuration(duration);

    if (uri) {
      const { sound } = await Audio.Sound.createAsync(
        { uri: uri },
        { shouldPlay: true }
      );
      await sound.playAsync();
      setSound(sound);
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

export const playAudio = async (
  uri,
  messageId,
  audioRef,
  setAudioRef,
  setPlayingMessageId,
  setIsPlaying
) => {
  try {
    if (audioRef) {
      await audioRef.stopAsync();
      await audioRef.unloadAsync();
      setAudioRef(null);
      setIsPlaying(false);
      setPlayingMessageId(null);
    }
    if (messageId || !isPlaying) {
      const sound = new Audio.Sound();
      await sound.loadAsync({ uri });

      setAudioRef(sound);
      setPlayingMessageId(messageId);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setAudioRef(null);
          setPlayingMessageId(null);
        }
      });

      await sound.playAsync();
      setIsPlaying(true);
    } else {
      await audioRef.stopAsync();
      setIsPlaying(false);
    }
  } catch (err) {
    console.error("Lỗi khi phát/dừng âm thanh:", err);
  }
};
