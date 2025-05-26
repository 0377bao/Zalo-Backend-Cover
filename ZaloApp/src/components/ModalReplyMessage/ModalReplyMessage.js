import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Image,
  
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Video } from "expo-av";

const ModalReplyMessage = ({ item, onClose, otherStyle }) => {
  console.log(item);
  return (
    <View style={[styles.overlay, otherStyle]}>
      <View style={styles.modalContent}>
        <View style={styles.sideLine} />

        <View style={styles.textContainer}>
          <Text style={styles.name}>{item.phoneSender.name}</Text>
          {item.type == "image" && item.content.split(";").length == 1 ? (
            <Image
              source={{
                uri: item.content,
              }}
              style={{ width: 40, height: 40 }}
            />
          ) : item.type == "image" && item.content.split(";").length > 1 ? (
            <View style={{ flexDirection: "row", columnGap: 4 }}>
              {item.content.split(";").map((child, index) => {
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
          ) : item.type == "file" &&
            item.content.substring(item.content.lastIndexOf(".") + 1) ===
              "mp4" ? (
            <Video
              source={{
                uri: item.content,
              }}
              style={{ width: 40, height: 40 }}
            />
          ) : (
            <Text style={styles.amount}>{item.content}</Text>
          )}
        </View>

        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="gray" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    width: "100%",
    alignItems: "center",
    position: "absolute",
    top: -61,
    left: 10,
    height: 50,
  },
  modalContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 8,
    width: "100%",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  sideLine: {
    width: 4,
    height: "100%",
    backgroundColor: "#3498db",
    borderRadius: 2,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },
  amount: {
    fontSize: 14,
    color: "#555",
  },
  closeBtn: {
    padding: 4,
  },
});

export default ModalReplyMessage;
