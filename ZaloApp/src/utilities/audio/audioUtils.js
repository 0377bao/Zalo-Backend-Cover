import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

// Hàm lấy quyền truy cập micro
export const getPermissions = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    console.log("Microphone permission status:", status);
    if (status !== "granted") {
        console.error("Permission to access microphone was denied");
        return false;
    }
    return true;
};

// Hàm format thời gian
export const formatDuration = (durationInSeconds) => {
    const minutes = Math.floor(durationInSeconds / 60);
    const seconds = durationInSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

// Hàm bắt đầu ghi âm
export const startRecording = async (recordingIntervalRef, setRecordingDuration, setIsRecording, setRecording, setRecordingStartTime, recording) => {
    try {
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
    } catch (err) {
        console.error("Failed to start recording", err);
    }
};

// Hàm dừng ghi âm
export const stopRecording = async (recording, setIsRecording, recordingIntervalRef, setRecording) => {
    try {
        if (!recording) return;

        setIsRecording(false);
        if (recordingIntervalRef.current) {
            clearInterval(recordingIntervalRef.current);
            recordingIntervalRef.current = null;
        }

        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        console.log("Recording stored at:", uri);

        setRecording(null);
    } catch (err) {
        console.error("Failed to stop recording", err);
    }
};

// Hàm phát âm thanh
export const playAudio = async (uri, audioRef, setAudioRef, setIsPlaying, setPlayingMessageId) => {
    try {
        if (audioRef) {
            await audioRef.stopAsync();
            await audioRef.unloadAsync();
            setAudioRef(null);
            setIsPlaying(false);
            setPlayingMessageId(null);
        }

        const sound = new Audio.Sound();
        await sound.loadAsync({ uri });
        setAudioRef(sound);

        sound.setOnPlaybackStatusUpdate((status) => {
            if (status.didJustFinish) {
                setIsPlaying(false);
                setAudioRef(null);
                setPlayingMessageId(null);
            }
        });

        await sound.playAsync();
        setIsPlaying(true);
    } catch (err) {
        console.error("Failed to play audio", err);
    }
};
