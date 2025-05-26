import React, { use, useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { socketNotification } from "config/socketNotification";
import { RootState } from "app/store";
import { endCall } from "features/callVideo/callVideoSlice";
import { UserProp } from "data/data";
import axiosInstance from "config/api";
import { i } from "react-router/dist/development/route-data-aSUFWnQ6";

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
  const [caller, setCaller] = useState<UserProp | null>(null);
  useEffect(() => {
    socketNotification.on("ice-candidate", ({ candidate, fromUser }) => {
      console.log("[Remote] nhận ICE-candidate từ", fromUser);
      pc.current
        ?.addIceCandidate(new RTCIceCandidate(candidate))
        .then(() => console.log("[Remote] addIceCandidate thành công"))
        .catch((err) => console.error("[Remote] addIceCandidate lỗi", err));
    });
    if (incomingCall) {
      getCaller();
    }
    return () => {
      socketNotification.off("ice-candidate");
    };
  }, []);
  const getCaller = async () => {
    try {
      const res = await axiosInstance.get(
        `/user-service/api/user/getDetailUser/${incomingCall?.fromUser}` // Lấy thông tin người gọi
      );
      const data = res.data;
      setCaller(data.data);
    } catch (err) {
      console.error(err);
    }
  };
  const declineCall = () => {
    dispatch(endCall());
    socketNotification.emit("user-left", {
      userLeft: user.userID,
      userCall: incomingCall?.fromUser,
    });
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
      pc.current?.addTrack(track, stream); // Thêm các track sau khi lấy được luồng
    });

    pc.current.ontrack = (event) => {
      remoteStreamRef.current.addTrack(event.track);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
      }
    };

    pc.current.onicecandidate = (event) => {
      if (event.candidate) {
        const c = event.candidate.toJSON(); // <-- serialize
        console.log("[Local] emit ICE-candidate:", c);
        console.log("usserId", user.userID);
        console.log("fromUser", incomingCall.fromUser);
        socketNotification.emit("ice-candidate", {
          candidate: c,
          toUser: incomingCall.fromUser,
          fromUser: user.userID,
        });
      }
    };

    await pc.current.setRemoteDescription(
      new RTCSessionDescription(incomingCall.offer)
    );
    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);
    console.log("toUser", incomingCall.fromUser);
    socketNotification.emit("answer", {
      answer,
      toUser: incomingCall.fromUser,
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
        padding: 30,
        border: "1px solid #e0e0e0",
        borderRadius: 12,
        backgroundColor: "#f9f9f9",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        width: 400,
        margin: "40px auto",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2 style={{ color: "#333", marginBottom: 20 }}>
        Đang trong cuộc gọi thoại...
      </h2>
      <div
        style={{
          borderRadius: "50%",
          overflow: "hidden",
          width: 120,
          height: 120,
          marginBottom: 20,
          backgroundColor: "#ddd",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {caller?.avatar ? (
          <img
            src={caller.avatar || "default-avatar.png"}
            alt="Caller Avatar"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <span style={{ fontSize: "2em", color: "#777" }}>
            {caller?.name?.charAt(0) || "?"}
          </span>
        )}
      </div>
      <p style={{ fontSize: "1.1em", color: "#555", marginBottom: 15 }}>
        {caller?.name || "Unknown User"} is calling...
      </p>
      <div style={{ display: "flex", gap: 15, marginBottom: 20 }}>
        <button
          onClick={declineCall}
          style={{
            backgroundColor: "#e53935",
            color: "#fff",
            padding: "12px 24px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            fontSize: "1em",
            transition: "background-color 0.3s ease",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = "#d32f2f")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = "#e53935")
          }
        >
          Kết thúc
        </button>
        {!isAccepted && (
          <button
            onClick={acceptCall}
            style={{
              backgroundColor: "#43a047",
              color: "#fff",
              padding: "12px 24px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontSize: "1em",
              transition: "background-color 0.3s ease",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = "#388e3c")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = "#43a047")
            }
          >
            Accept
          </button>
        )}
      </div>
      {isAccepted && (
        <div style={{ position: "relative", width: "100%", maxWidth: "600px" }}>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={{
              width: "100%",
              height: "250px",
              borderRadius: 8,
              backgroundColor: "#222",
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
              top: "10px",
              left: "10px",
              width: "30%", // Điều chỉnh kích thước theo ý muốn
              height: "auto",
              borderRadius: 8,
              backgroundColor: "#222",
              objectFit: "cover",
              zIndex: 10, // Đảm bảo video cục bộ nằm trên
              maxWidth: "150px", // Giới hạn kích thước tối đa
            }}
          />
        </div>
      )}
    </div>
  );
};

export default IncomingCallModal;
