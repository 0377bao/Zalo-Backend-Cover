import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const ModalReplyMessage = ({ item, onClose, otherStyle }) => {
  return (
    <View style={[styles.overlay, otherStyle]}>
      <View style={styles.modalContent}>
        <View style={styles.sideLine} />

        <View style={styles.textContainer}>
          <Text style={styles.name}>{item.phoneSender.name}</Text>
          <Text style={styles.amount}>{item.content}</Text>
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
