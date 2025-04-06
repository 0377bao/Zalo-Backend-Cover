import QRCode from "react-qr-code";
import classNames from "classnames/bind";
import styles from "./Login.module.scss";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { data, useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

const Login: React.FC = () => {
  const [qrCodeValue, setQrCodeValue] = useState<string>("");
  const [socket, setSocket] = useState<any>(null);
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null); // Thêm state để lưu thông tin người dùng

  useEffect(() => {
    // Khởi tạo kết nối Socket.IO
    const newSocket = io("http://localhost:3001");
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Hàm gọi API để tạo mã QR
    const fetchQRCode = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3000/user-service/api/account/generate-qr"
        );
        console.log("Generate QR Response:", response);
        if (response.data.status === "OK") {
          setQrCodeValue(response.data.sessionId);
          socket?.on(
            `scan-success-${response.data.sessionId}`,
            (data: { user: any }) => {
              setUser(data.user); // Lưu thông tin người dùng vào state
              console.log("User Data:", data.user);
            }
          );

          // Lắng nghe sự kiện session hết hạn cho sessionId này
          socket?.on(
            `session-expired-${response.data.sessionId}`,
            (data: { message: string }) => {
              if (user) {
                console.log("Session Expired:", data.message);
                setQrCodeValue(""); // Ẩn mã QR
                alert(data.message + ". Please generate a new QR code.");
              }
            }
          );
          // Lắng nghe sự kiện đăng nhập thành công cho sessionId này
          socket?.on(
            `login-success-${response.data.sessionId}`,
            (data: { accessToken: string }) => {
              console.log("Login Successful:", data);
              localStorage.setItem("accessToken", data.accessToken);
              navigate("/");
            }
          );
        }
      } catch (error) {
        console.error("Tạo mã QR không thành công:", error);
        setQrCodeValue(""); // Xóa mã QR nếu có lỗi
        alert("Failed to generate QR code. Please try again.");
      }
    };

    if (socket) {
      fetchQRCode(); // Gọi API lần đầu khi component mount và socket sẵn sàng

      // Thiết lập interval để gọi API tạo mã QR mới sau một khoảng thời gian
      const interval = setInterval(fetchQRCode, 110 * 1000); // Gọi lại sau 1 phút 50 giây, đảm bảo trước khi backend timeout

      // Dọn dẹp interval và các listener socket khi component bị unmount
      return () => {
        clearInterval(interval);
        if (qrCodeValue) {
          socket?.off(`session-expired-${qrCodeValue}`);
          socket?.off(`login-success-${qrCodeValue}`);
        }
      };
    }
  }, [socket, navigate]);

  console.log("Current QR Code Value:", qrCodeValue);

  return (
    <div className={cx("login-page")}>
      <div className={cx("header-login")}>
        <h1>Zalo</h1>
        <p>Đăng nhập tài khoản Zalo</p>
        <p>để kết nối với ứng dụng Zalo Web</p>
      </div>
      <div className={cx("qr-container")}>
        <h4>Đăng nhập qua mã QR</h4>
        {qrCodeValue && <QRCode value={qrCodeValue} size={256} />}
      </div>
    </div>
  );
};

export default Login;
