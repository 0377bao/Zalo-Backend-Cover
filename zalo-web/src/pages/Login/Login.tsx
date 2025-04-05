import classNames from "classnames/bind";
import styles from "./Login.module.scss";
import React, { useState, useEffect } from "react";
import axios from "axios";
import QRCode from "react-qr-code";

const cx = classNames.bind(styles);

const Login: React.FC = () => {
  const [qrCodeValue, setQrCodeValue] = useState<string>("");

  useEffect(() => {
    // Hàm gọi API
    const fetchQRCode = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3000/user-service/api/account/generate-qr"
        );
        console.log(response);
        if (response.data.status === "OK") {
          setQrCodeValue(response.data.sessionId);
        }
      } catch (error) {
        console.error("Tạo mã QR không thành công:", error);
      }
    };

    // Gọi API ngay lập tức
    fetchQRCode();

    // Thiết lập interval để gọi API mỗi 30 giây
    const interval = setInterval(fetchQRCode, 30000);

    // Dọn dẹp interval khi component bị unmount
    return () => clearInterval(interval);
  }, []);

  console.log(qrCodeValue);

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
