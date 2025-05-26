import QRCode from "react-qr-code";
import classNames from "classnames/bind";
import styles from "./Login.module.scss";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useDispatch } from "react-redux";
import { clearUser, setUser } from "features/user/userSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../app/store";
import { jwtDecode } from "jwt-decode";

const cx = classNames.bind(styles);

type TokenPayload = {
  exp: number;
  iat: number;
  payload: {
    phone: string;
    userID: number;
  };
};

const Login: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  const [qrCodeValue, setQrCodeValue] = useState<string>("");
  const [socket, setSocket] = useState<any>(null);
  const navigate = useNavigate();
  const [isTimeout, setIsTimeout] = useState(false);

  // // Khởi tạo kết nối Socket.IO
  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_HTTP_USER, {
      transports: ["websocket"],
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Lấy accessToken từ localStorage
  const accessToken = localStorage.getItem("accessToken");
  // giải mã accessToken
  let decodedToken;
  if (accessToken) {
    decodedToken = jwtDecode<TokenPayload>(accessToken);
  }

  // Nếu có accessToken, gọi API để lấy thông tin người dùng và điều hướng đến trang home
  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (accessToken && decodedToken.payload.userID) {
          console.log(process.env.REACT_APP_HTTP_GATEWAY);
          const res = await axios.get(
            `${process.env.REACT_APP_HTTP_GATEWAY}/user-service/api/user/getDetailUser/${decodedToken.payload.userID}`,
            {
              headers: {
                token: `Bearer ${accessToken}`,
              },
            }
          );

          if (res.status === 200 && res.data.status === "OK") {
            dispatch(setUser(res.data.data)); // cập nhật Redux
            navigate("/home");
          }
        }
      } catch (error) {
        console.error("Lỗi khi đồng bộ user:", error);
      }
    };

    fetchUser();
  }, []);

  // Hàm gọi API để tạo mã QR
  const fetchQRCode = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_HTTP_GATEWAY}/user-service/api/account/generate-qr`
      );
      console.log("Generate QR Response:", response);
      if (response.data.status === "OK") {
        setQrCodeValue(response.data.sessionId);
        socket?.on(
          `scan-success-${response.data.sessionId}`,
          (data: { user: any }) => {
            // Lưu thông tin người dùng vào Redux store
            dispatch(setUser(data.user));
          }
        );

        // Lắng nghe sự kiện session hết hạn cho sessionId này
        socket?.on(
          `session-expired-${response.data.sessionId}`,
          (data: { message: string }) => {
            console.log("Session Expired:", data.message);
            setIsTimeout(true);
            dispatch(clearUser());
          }
        );
        // Lắng nghe sự kiện đăng nhập thành công cho sessionId này
        socket?.on(
          `login-success-${response.data.sessionId}`,
          (data: { accessToken: string; refreshToken: string }) => {
            console.log("Login Successful:", data);
            // Lưu accessToken vào localStorage
            localStorage.setItem("accessToken", data.accessToken);
            // Lưu refreshToken vào localStorage
            localStorage.setItem("refreshToken", data.refreshToken);
            console.log("Access Token:", data.accessToken);
            navigate("/home");
          }
        );
      }
    } catch (error) {
      console.error("Tạo mã QR không thành công:", error);
      setQrCodeValue("");
    }
  };

  useEffect(() => {
    if (socket) {
      console.log("Socket is ready, fetching QR code...");
      fetchQRCode(); // Gọi API lần đầu khi component mount và socket sẵn sàng
      // Dọn dẹp interval và các listener socket khi component bị unmount
      return () => {
        if (qrCodeValue) {
          socket?.off(`session-expired-${qrCodeValue}`);
          socket?.off(`login-success-${qrCodeValue}`);
        }
      };
    }
  }, [socket, navigate]);

  console.log("Current QR Code Value:", qrCodeValue);

  const handleGetNewQRCode = () => {
    setQrCodeValue("");
    setIsTimeout(false);
    // setUser(null);
    // Gọi lại hàm fetchQRCode để tạo mã QR mới
    fetchQRCode();
  };

  return (
    <div className={cx("login-page")}>
      <div className={cx("header-login")}>
        <h1>Zalo</h1>
        <p>Đăng nhập tài khoản Zalo</p>
        <p>để kết nối với ứng dụng Zalo Web</p>
      </div>
      <div className={cx("qr-container")}>
        <h4>Đăng nhập qua mã QR</h4>
        {user && !isTimeout ? (
          <div className={cx("qr-success")}>
            <UserAvatar imgUrl={user.avatar} size={100} />
            <h3 className={cx("user-name")}>{user.name}</h3>
            <p>
              Quét mã thành công. Vui lòng chọn "Đăng nhập" trên thiết bị di
              động của bạn.
            </p>
          </div>
        ) : (
          <div className={cx("qr-code")}>
            {qrCodeValue && <QRCode value={qrCodeValue} size={240} />}
            {isTimeout && (
              <div className={cx("overlay")}>
                <p>Mã QR hết hạn</p>
                <button
                  className={cx("overlay-button")}
                  onClick={handleGetNewQRCode}
                >
                  Lấy mã mới
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
