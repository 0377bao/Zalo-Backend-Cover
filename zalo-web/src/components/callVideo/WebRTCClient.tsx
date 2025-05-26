import { socketNotification } from "config/socketNotification";
import React, { useEffect, useRef } from "react";

interface WebRTCClientProps {
  userId: number | undefined;
  targetUserId: number | undefined; // UserId mình muốn call tới
  onRequestClose: () => void;
}

const WebRTCClient: React.FC<WebRTCClientProps> = ({
  userId,
  targetUserId,
  onRequestClose,
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pc = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    if (pc.current) {
      return;
    }

    if (localVideoRef.current?.srcObject) {
      console.log("Stream already started, skipping...");
      return;
    } else {
      console.log("Starting local stream");
      startLocalStream();
    }
    // Nhận ICE candidate từ callee
    socketNotification.on("ice-candidate", ({ candidate, fromUser }) => {
      console.log("[Remote] nhận ICE-candidate từ", fromUser, candidate);
      if (candidate && pc.current) {
        pc.current
          .addIceCandidate(new RTCIceCandidate(candidate))
          .then(() => console.log("✅ Caller thêm ICE candidate thành công"))
          .catch((e) => console.error("❌ Caller thêm ICE lỗi", e));
      }
    });

    // Nhận answer từ callee
    socketNotification.on("answer", ({ answer }) => {
      if (pc.current && answer) {
        pc.current
          .setRemoteDescription(new RTCSessionDescription(answer))
          .then(() => console.log("✅ Caller đã setRemoteDescription(answer)"))
          .catch((e) => console.error("❌ Caller setRemoteDescription lỗi", e));
      }
    });
    return () => {
      socketNotification.off("offer");
      socketNotification.off("answer");
      socketNotification.off("ice-candidate");
      socketNotification.off("user-left");
    };
  }, []);

  const startLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      stream.getVideoTracks().forEach((track) => {
        console.log(
          "Caller video track",
          track.id,
          "muted:",
          track.muted,
          "readyState:",
          track.readyState
        );
      });
      stream.getAudioTracks().forEach((track) => {
        console.log(
          "Caller audio track",
          track.id,
          "muted:",
          track.muted,
          "readyState:",
          track.readyState
        );
      });
      stream
        .getTracks()
        .forEach((track) => pc.current?.addTrack(track, stream));

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Failed to get local stream", err);
    }
  };

  const createPeerConnection = async (remoteUserId: string) => {
    if (pc.current) return;
    cleanupPeer();
    pc.current = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" }, // STUN public
        {
          urls: "turn:numb.viagenie.ca:3478",
          username: "openrelay",
          credential: "openrelay",
        },
      ],
      iceTransportPolicy: "all",
      bundlePolicy: "balanced",
      rtcpMuxPolicy: "require",
      iceCandidatePoolSize: 0,
    });
    pc.current.oniceconnectionstatechange = () =>
      console.log("[Callee] ICE state:", pc.current?.iceConnectionState);
    pc.current.onconnectionstatechange = () =>
      console.log("[Callee] Connection state:", pc.current?.connectionState);
    const localStream = localVideoRef.current?.srcObject as MediaStream;
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        pc.current?.addTrack(track, localStream);
      });
    }

    pc.current.ontrack = (event) => {
      console.log("Receiving remote track");
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.current.onicecandidate = (event) => {
      if (event.candidate) {
        console.log("[Local] emit ICE-candidate:", event.candidate.toJSON());
        socketNotification.emit("ice-candidate", {
          candidate: event.candidate.toJSON(),
          toUser: remoteUserId,
          fromUser: userId,
        });
      }
    };
  };

  const callUser = async () => {
    await createPeerConnection(targetUserId + "");
    const offer = await pc.current?.createOffer();
    console.log("Creating offer", offer);
    if (offer) {
      await pc.current?.setLocalDescription(offer);
      socketNotification.emit("offer", {
        offer,
        toUser: targetUserId,
        fromUser: userId,
      });
    }
  };
  const cleanupPeer = () => {
    if (pc.current) {
      // stop all senders/receivers
      pc.current.getSenders().forEach((s) => s.track?.stop());
      pc.current.getReceivers().forEach((r) => r.track?.stop());
      // remove listeners (nếu bạn gán ở trên instance cũ)
      pc.current.onicecandidate = null;
      pc.current.ontrack = null;
      pc.current.oniceconnectionstatechange = null;
      pc.current.onconnectionstatechange = null;
      pc.current.close();
      pc.current = null;
    }
  };
  const hangUp = async () => {
    console.log("👉 Hang up call");

    // Step 1: Close peer connection
    if (pc.current) {
      pc.current?.getSenders().forEach((sender) => sender.track?.stop());
      pc.current.getReceivers().forEach((receiver) => receiver.track?.stop());
      pc.current.close();
      pc.current = null;
      socketNotification.emit("user-left", {
        userLeft: userId,
        userCall: targetUserId,
      });
    }

    // Step 2: Stop local media stream immediately
    const localVideo = localVideoRef.current;
    if (localVideo && localVideo.srcObject) {
      const stream = localVideo.srcObject as MediaStream;

      stream.getTracks().forEach((track) => {
        console.log(`🛑 Stopping track: ${track.kind}`);
        track.stop();
      });
      stream.getVideoTracks().forEach((track) => {
        console.log(`🛑 Stopping video track: ${track.kind}`);
        track.stop();
      });
      stream.getAudioTracks().forEach((track) => {
        console.log(`🛑 Stopping audio track: ${track.kind}`);

        track.stop();
      });
      localVideo.srcObject = null;
    }
    // Step 3: Clear remote stream
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
      console.log("🛑 Stopping remote stream");
    }
    console.log(localVideo?.srcObject);
    // Step 4: Callback to parent to close modal
    onRequestClose();
  };

  return (
    <div>
      <h2>WebRTC Video Call</h2>
      <div style={{ display: "flex", gap: "20px" }}>
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: "300px",
            backgroundColor: "black",
            transform: "scaleX(-1)",
          }}
        />
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          style={{ width: "300px", backgroundColor: "black" }}
        />
      </div>
      <div
        style={{
          marginTop: "20px",
          display: "flex",
          gap: "10px",
          backgroundColor: "red",
        }}
      >
        <button onClick={callUser}>Call {targetUserId}</button>
        <button
          onClick={hangUp}
          style={{
            marginLeft: "10px",
            backgroundColor: "blue",
            color: "white",
          }}
        >
          Hang Up
        </button>
      </div>
    </div>
  );
};

export default WebRTCClient;
