import React from "react";
import QRCodeGenerator from "react-qr-code";

const QRCode: React.FC<{ value: string; size: number }> = ({ value, size }) => {
    return (
        <div style={{ width: size, height: size }}>
            <QRCodeGenerator value={value} size={size} />
        </div>
    );
};

export default QRCode;

