import React, { use, useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { socketNotification } from "config/socketNotification";
import { RootState } from "app/store";
import { endCall } from "features/callVideo/callVideoSlice";
import { UserProp } from "data/data";

const IncomingCallModal: React.FC = () => {
  const dispatch = useDispatch();
  const incomingCall = useSelector(
    (state: RootState) => state.callVideo.incomingCall
  );
  const pc = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const user = useSelector((state: RootState) => state.user) as UserProp;
  const [isAccepted, setIsAccepted] = useState(false);
  const remoteStreamRef = useRef<MediaStream>(new MediaStream());
  useEffect(() => {
    socketNotification.on("ice-candidate", ({ candidate, fromUser }) => {
      console.log("[Remote] nhận ICE-candidate từ", fromUser, candidate);
      pc.current
        ?.addIceCandidate(new RTCIceCandidate(candidate))
        .then(() => console.log("[Remote] addIceCandidate thành công"))
        .catch((err) => console.error("[Remote] addIceCandidate lỗi", err));
    });

    return () => {
      socketNotification.off("ice-candidate");
    };
  }, []);

  const declineCall = () => {
    dispatch(endCall());
  };
  const acceptCall = async () => {
    setIsAccepted(true);
    if (!incomingCall) return;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }

    pc.current = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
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
      console.log("[Caller] ICE state:", pc.current?.iceConnectionState);
    pc.current.onconnectionstatechange = () =>
      console.log("[Caller] Connection state:", pc.current?.connectionState);
    stream.getTracks().forEach((track) => {
      pc.current?.addTrack(track, stream);
    });

    pc.current.ontrack = (event) => {
      remoteStreamRef.current.addTrack(event.track);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
      }
    };

    pc.current.onicecandidate = (event) => {
      if (event.candidate) {
        console.log("[Local] emit ICE-candidate:", event.candidate.toJSON());
        socketNotification.emit("ice-candidate", {
          candidate: event.candidate,
          toUser: incomingCall.fromUser?.id,
          fromUser: user.userID,
        });
      }
    };

    await pc.current.setRemoteDescription(
      new RTCSessionDescription(incomingCall.offer)
    );
    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);

    socketNotification.emit("answer", {
      answer,
      toUser: incomingCall.fromUser.id,
      fromUser: user.userID,
    });
  };

  if (!incomingCall) return null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: 20,
        border: "1px solid #ddd",
        borderRadius: 10,
        backgroundColor: "#fff",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        width: 360,
        margin: "auto",
      }}
    >
      <h2>Incoming Call</h2>
      <video
        ref={localVideoRef}
        autoPlay
        muted
        playsInline
        width={300}
        style={{ marginBottom: 10 }}
      />
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        width={300}
        style={{ marginBottom: 10, backgroundColor: "#000" }}
      />
      <div style={{ display: "flex", gap: "10px" }}>
        <button
          onClick={declineCall}
          style={{
            backgroundColor: "#f44336",
            color: "#fff",
            padding: "8px 16px",
          }}
        >
          Decline
        </button>
      </div>
      {!isAccepted && (
        <button onClick={acceptCall} style={{ backgroundColor: "#4CAF50" }}>
          Accept
        </button>
      )}
    </div>
  );
};

export default IncomingCallModal;
