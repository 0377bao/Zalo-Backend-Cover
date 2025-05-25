import React, { use, useEffect, useRef } from "react";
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
  useEffect(() => {
    if (!incomingCall) return;

    const start = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      pc.current = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });

      stream.getTracks().forEach((track) => {
        pc.current?.addTrack(track, stream);
      });

      pc.current.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      pc.current.onicecandidate = (event) => {
        if (event.candidate) {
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

    start();

    socketNotification.on("ice-candidate", ({ candidate }) => {
      if (candidate) {
        pc.current?.addIceCandidate(new RTCIceCandidate(candidate));
      }
    });

    return () => {
      socketNotification.off("ice-candidate");
    };
  }, [incomingCall]);

  const declineCall = () => {
    dispatch(endCall());
  };

  if (!incomingCall) return null;

  return (
    <div>
      <h2>Incoming Call</h2>
      <video ref={localVideoRef} autoPlay muted playsInline width={200} />
      <video ref={remoteVideoRef} autoPlay playsInline width={200} />
      <button onClick={declineCall}>Decline</button>
    </div>
  );
};

export default IncomingCallModal;
