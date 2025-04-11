import React from "react";
import classNames from "classnames/bind";
import styles from "./PopupNotification.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, SlArrowLeft } from "../../components/icons/icons";

const cx = classNames.bind(styles);

interface PopupNotificationProps {
  isOpen: boolean;
  message: string;
  type?: "success" | "error" | "warning" | "info" | "confirm";
  onClose: () => void;
  onConfirm?: () => void; // dùng cho confirmation
}

const PopupNotification: React.FC<PopupNotificationProps> = ({
  isOpen,
  message,
  type = "info",
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className={cx("overlay")} onClick={onClose}>
      <div
        className={cx("notification", type)}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className={cx("closeBtn")}>
          <IconWrapper icon={AiOutlineClose} size={16} color="#000" />
        </button>
        <div className={cx("header")}>
          <span>{type === "confirm" ? "Xác nhận" : "Thông báo"}</span>
        </div>
        <div className={cx("message")}>{message}</div>

        {type === "confirm" && (
          <div className={cx("actions")}>
            <button className={cx("btn", "confirm")} onClick={onConfirm}>
              Có
            </button>
            <button className={cx("btn", "cancel")} onClick={onClose}>
              Không
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PopupNotification;
