import classNames from "classnames/bind";
import styles from "./InfoAccount.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineClose,
  CiEdit,
  IoWarningOutline,
  MdBlock,
} from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { HiOutlineUsers } from "react-icons/hi";
import { FaRegAddressCard } from "react-icons/fa";
import axiosInstance from "config/api";
import { useEffect, useState } from "react";
import { UserProp } from "data/data";
import { formatDateToDDMMYYYY } from "utils";

const cx = classNames.bind(styles);

type InfoAccountProps = {
  isOpen: boolean;
  onClose: () => void;
  phoneNumber?: string;
};

const InfoAccount = ({ isOpen, onClose, phoneNumber }: InfoAccountProps) => {
  console.log(phoneNumber);
  const [infoAccount, setInfoAccount] = useState<UserProp>();

  const getUserInfo = async (phoneNumber: string) => {
    try {
      const response = await axiosInstance.get(
        `/user-service/api/user/getDetailUserByPhone/${phoneNumber}`
      );
      console.log("Thông tin tài khoản:", response.data);
      return response.data;
    } catch (error) {
      console.error("Lỗi khi lấy thông tin tài khoản:", error);
      throw error;
    }
  };

  useEffect(() => {
    if (phoneNumber) {
      getUserInfo(phoneNumber)
        .then((data) => {
          setInfoAccount(data.data);
        })
        .catch((error) => {
          console.error("Error fetching user info:", error);
        });
    }
  }, []);

  console.log("Thông tin tài khoản:", infoAccount);

  if (!isOpen) return null;
  return (
    <div className={cx("info-account-modal")}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          <h3>Thông tin tài khoản</h3>
          <button onClick={onClose} className={cx("icon-btn")}>
            <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
          </button>
        </div>
        <div className={cx("modal-body")}>
          <div className={cx("header-info")}>
            <img
              src={
                infoAccount?.background
                  ? infoAccount?.background
                  : "https://res-zalo.zadn.vn/upload/media/2019/9/18/28_1568803270858_25195.jpg"
              }
              alt="User Avatar"
            />
            <div className={cx("user-info")}>
              <div className={cx("user-avatar")}>
                <UserAvatar
                  imgUrl={infoAccount?.avatar ? infoAccount?.avatar : ""}
                  size={80}
                />
              </div>
              <div className={cx("user-name")}>
                <h3>{infoAccount?.name}</h3>
                <button className={cx("icon-btn")}>
                  <IconWrapper icon={CiEdit} size={20} color="#000" />
                </button>
              </div>
            </div>
          </div>

          <div className={cx("actions-container")}>
            <div className={cx("message")}>
              <p>Xin chào! Kết bạn với mình nhé!</p>
            </div>

            <div className={cx("actions")}>
              <button className={cx("accept-button")}>Đồng ý</button>
              <button className={cx("text-button")}>Nhắn tin</button>
            </div>
          </div>

          <div className={cx("user-detail")}>
            <h3>Thông tin cá nhân</h3>
            <div className={cx("detail-item")}>
              <span>Giới tính</span>
              <p>{infoAccount?.gender ? "Nam" : "Nữ"}</p>
            </div>
            <div className={cx("detail-item")}>
              <span>Ngày sinh</span>
              <p>
                {formatDateToDDMMYYYY(infoAccount?.dob ? infoAccount?.dob : "")}
              </p>
            </div>
          </div>

          <div className={cx("options")}>
            <div className={cx("option-item")}>
              <IconWrapper icon={HiOutlineUsers} size={18} color="#000" />
              <p>Nhóm chung</p>
            </div>
            <div className={cx("option-item")}>
              <IconWrapper icon={FaRegAddressCard} size={18} color="#000" />
              <p>Chia sẻ danh thiếp</p>
            </div>
            <div className={cx("option-item")}>
              <IconWrapper icon={MdBlock} size={18} color="#000" />
              <p>Chặn tin nhắn và cuộc gọi</p>
            </div>
            <div className={cx("option-item")}>
              <IconWrapper icon={IoWarningOutline} size={18} color="#000" />
              <p>Báo xấu</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoAccount;
