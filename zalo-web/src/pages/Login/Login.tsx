import React, { useState, useEffect } from "react";
import axios from "axios";
import QRCode from "react-qr-code";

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
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Login</h1>
      <p>Scan the QR code below to log in:</p>
      {qrCodeValue && <QRCode value={qrCodeValue} size={256} />}
    </div>
  );
};

export default Login;
