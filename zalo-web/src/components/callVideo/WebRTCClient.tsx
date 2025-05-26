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
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);
  const firstTime = useRef<Number>(0);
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
      console.log("[Caller] RECEIVED ICE-candidate:", candidate);
      if (!pc.current) return;

      const rtcCandidate = new RTCIceCandidate(candidate);

      // Nếu chưa có remoteDescription thì đệm
      if (!pc.current.remoteDescription) {
        console.log("[Caller] remoteDescription chưa set, đệm candidate");
        pendingCandidates.current.push(candidate);
      } else {
        pc.current
          .addIceCandidate(rtcCandidate)
          .then(() => console.log("[Caller] addIceCandidate OK"))
          .catch((e) => console.error("[Caller] addIceCandidate ERROR", e));
      }
    });

    socketNotification.on("answer", async ({ answer }) => {
      if (
        pc.current?.signalingState === "have-local-offer" &&
        answer &&
        firstTime.current === 0
      ) {
        firstTime.current = 1;
        socketNotification.off("answer");
        await pc.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
        console.log("[Caller] setRemoteDescription(answer) OK");

        // Flush mọi candidate đã đệm
        pendingCandidates.current.forEach((cand) => {
          pc.current
            ?.addIceCandidate(new RTCIceCandidate(cand))
            .then(() => console.log("[Caller] flush addIceCandidate OK"));
        });
        pendingCandidates.current = []; // xóa queue
      }
    });
    socketNotification.on("user-left", ({ userLeft, userCall }) => {
      console.log(
        `[Caller] User ${userLeft} đã rời cuộc gọi với ${userCall}, kết thúc cuộc gọi`
      );
      hangUp();
    });
    return () => {
      socketNotification.off("offer");
      socketNotification.off("answer");
      socketNotification.off("ice-candidate");
      socketNotification.off("user-left");
      firstTime.current = 0;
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
    console.log("usss");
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: 20,
        border: "1px solid #e0e0e0",
        borderRadius: 8,
        backgroundColor: "#f9f9f9",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
        width: "100%",
        height: "100%",

        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2 style={{ color: "#333", marginBottom: 15 }}>
        Đang trong cuộc gọi thoại...
      </h2>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "80%",
          marginBottom: 15,
        }}
      >
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 6,
            backgroundColor: "black",
            objectFit: "cover",
          }}
        />
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          style={{
            position: "absolute",
            top: "5px",
            left: "5px",
            width: "30%",
            height: "auto",
            borderRadius: 6,
            backgroundColor: "black",
            objectFit: "cover",
            zIndex: 10,
            maxWidth: "150px",
          }}
        />
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={callUser}
          style={{
            backgroundColor: "#2196f3",
            color: "#fff",
            padding: "10px 15px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            fontSize: "0.9em",
            transition: "background-color 0.3s ease",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = "#1976d2")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = "#2196f3")
          }
        >
          Gọi
        </button>
        <button
          onClick={hangUp}
          style={{
            backgroundColor: "#f44336",
            color: "#fff",
            padding: "10px 15px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
            fontSize: "0.9em",
            transition: "background-color 0.3s ease",
            marginLeft: 5,
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = "#d32f2f")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = "#f44336")
          }
        >
          Kết thúc
        </button>
      </div>
    </div>
  );
};

export default WebRTCClient;
