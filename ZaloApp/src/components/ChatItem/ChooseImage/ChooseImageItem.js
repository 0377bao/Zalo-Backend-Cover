import React from "react";
import { Image, TouchableOpacity, View, StyleSheet, Text } from "react-native";
import { Video } from "expo-av";

const ChooseImageItem = ({ item, selectedImages, setSelectedImages }) => {
  if (item.id === 1 && item.type === "photo") {
    return (
      <TouchableOpacity style={styles.captureButton} onPress={() => console.log("Chụp ảnh")}>
        <Image
          source={{ uri: "https://cdn-icons-png.flaticon.com/512/685/685655.png" }}
          style={styles.cameraIcon}
        />
        <Text style={styles.captureText}>Chụp ảnh</Text>
      </TouchableOpacity>
    );
  }

  const isSelected = selectedImages.some((img) => img.id === item.id);
  const index = selectedImages.findIndex((img) => img.id === item.id) + 1;

  const handleSelect = () => {
    if (isSelected) {
      setSelectedImages((prev) => prev.filter((img) => img.id !== item.id));
    } else {
      setSelectedImages((prev) => [...prev, item]);
    }
  };

  return (
    <TouchableOpacity style={styles.imageItem}>
      {item.type === "video" ? (
        <>
          <Video
            source={{ uri: item.uri.split("#")[0] }}
            style={styles.image}
            isMuted={true}
            shouldPlay={false}
            resizeMode="cover"
            useNativeControls={false}
            onError={(e) => console.log("📛 Video error:", e)}
            onLoad={(status) => console.log("✅ Video loaded:", status)}
          />
          <View style={styles.durationContainer}>
            <Text style={styles.durationText}>
              🎬 {Math.floor(item.duration)}s
            </Text>
          </View>
        </>
      ) : (
        <Image source={{ uri: item.image }} style={styles.image} />
      )}

      <View
        style={[
          styles.image,
          { position: "absolute", backgroundColor: "rgba(0, 0, 0, 0.2)" },
        ]}
      />

      <TouchableOpacity
        style={[styles.checkBox, isSelected && styles.checked]}
        onPress={handleSelect}
      >
        {isSelected && <Text style={styles.selectedText}>{index}</Text>}
      </TouchableOpacity>

      {isSelected && <View style={styles.overlay} />}
    </TouchableOpacity>
  );
};

export default ChooseImageItem;

const styles = StyleSheet.create({
  captureButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#f5f5f5",
    width: 120,
    height: 120,
  },
  cameraIcon: {
    width: 40,
    height: 40,
    tintColor: "#666",
  },
  captureText: {
    fontSize: 14,
    color: "#333",
    marginTop: 5,
  },
  imageItem: {
    width: 125,
    height: 125,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    pointerEvents: "box-none",
    margin: 3,
  },
  image: {
    width: "100%",
    height: "100%",
    zIndex: 0,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 8,
    zIndex: 1,
  },
  checkBox: {
    width: 24,
    height: 24,
    backgroundColor: "transparent",
    position: "absolute",
    top: 10,
    right: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  checked: {
    backgroundColor: "#008efc",
  },
  selectedText: {
    color: "white",
    fontWeight: "bold",
  },
  durationContainer: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    zIndex: 2,
  },
  durationText: {
    color: "#fff",
    fontSize: 10,
  },
});
