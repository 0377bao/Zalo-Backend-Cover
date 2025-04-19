// src/contexts/SocketContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState();
  useEffect(() => {
    const newSocket = io("http://192.168.20.115:3004", { autoConnect: false });
    setSocket(newSocket.connect());
    console.log("Init socket success !!!");
    return () => {
      newSocket.disconnect();
      console.log("Disconnect socket success !!!");
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
