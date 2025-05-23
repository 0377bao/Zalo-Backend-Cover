import React, { useState } from "react";
import Modal from "react-modal";
import WebRTCClient from "./WebRTCClient";

interface VideoModalProps {
  isOpen: boolean;
  onRequestClose: () => void;
  userId: number | undefined;
  targetUserId: number | undefined; // UserId của người gọi
}

const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onRequestClose,
  userId,
  targetUserId,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      contentLabel="Video Call"
      ariaHideApp={false}
      style={{
        content: {
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "80%",
          maxWidth: "800px",
          height: "80%",
          backgroundColor: "#000",
          padding: "20px",
        },
      }}
    >
      <h2 style={{ color: "white" }}>Video Call</h2>
      <WebRTCClient
        userId={userId}
        targetUserId={targetUserId}
        onRequestClose={onRequestClose}
      />
      {/* <button
        onClick={onRequestClose}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          fontSize: "16px",
          backgroundColor: "red",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        Hang Up
      </button> */}
    </Modal>
  );
};

export default VideoModal;
