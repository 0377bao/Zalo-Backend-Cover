import classNames from "classnames/bind";
import styles from "./Profile.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineCamera,
  AiOutlineClose,
  CiEdit,
  IoImageOutline,
  SlArrowLeft,
} from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { use, useEffect, useMemo, useState } from "react";
import { UserProps } from "data/data";
import { formatDateToDDMMYYYY } from "utils";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import api from "config/api";

const cx = classNames.bind(styles);

type ProfileProps = {
  userData?: UserProps;
  isOpen: boolean;
  onClose: () => void;
};

type TokenPayload = {
  exp: number;
  iat: number;
  payload: {
    phone: string;
    userID: number;
  };
};

const years: number[] = Array.from(
  { length: new Date().getFullYear() - 1926 },
  (_, i) => new Date().getFullYear() - i
);
const months: string[] = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);

function getDaysInMonth(month: number, year: number): number[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => i + 1);
}

function Profile({ userData, isOpen, onClose }: ProfileProps) {
  // lấy user từ localStorage
  const [user,setUser] = useState<UserProps | null>(userData ?? null);
  // lấy accessToken từ localStorage
  const accessToken: any = localStorage.getItem("accessToken");
  const [phoneNumber, setPhoneNumber] = useState<string>("");

  // giải mã accessToken để lấy thông tin người dùng

  const decodedToken = jwtDecode<TokenPayload>(accessToken);
  const dob = new Date(user?.dob ?? "");
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [selectedYear, setSelectedYear] = useState<number>(dob.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<string>(
    dob.getMonth() + 1 < 10 ? `0${dob.getMonth() + 1}` : `${dob.getMonth() + 1}`
  );
  const [selectedDay, setSelectedDay] = useState<number>(dob.getDate());

  const [gender, setGender] = useState<boolean>(user?.gender ?? false);
  const [name, setName] = useState<string>(user?.name ?? "");
  const [isEditPhoto, setIsEditPhoto] = useState<boolean>(false);

  // tính số ngày trong tháng, năm đã chọn
  const days = useMemo(
    () => getDaysInMonth(Number(selectedMonth), selectedYear),
    [selectedMonth, selectedYear]
  );

  // tính lại số ngày nếu ngày đã chọn lớn hơn số ngày trong tháng
  useEffect(() => {
    const maxDay = getDaysInMonth(Number(selectedMonth), selectedYear).length;
    if (selectedDay > maxDay) {
      setSelectedDay(maxDay);
    }
  }, [selectedMonth, selectedYear]);

  if (!isOpen) return null;

  // đóng modal
  const handleClose = () => {
    setIsEditMode(false);
    setIsEditPhoto(false);
    onClose();
  };
  // cập nhật thông tin người dùng
  const handleUpdateUser = async () => {
    const data = {
      userName: name,
      gender: gender,
      dob: new Date(
        `${selectedYear}-${selectedMonth}-${selectedDay}`
      ).toISOString(),
    };
    console.log(data);
    try{
    const res = await axios.post(`http://localhost:3000/user-service/api/user/update/${Number(user?.userID)}`, data, {
      headers: {
        token: `Bearer ${accessToken}`,
      }});
    }catch (error) {
      console.log(error);
    }
    const userJson = localStorage.getItem("user");
    const userData = userJson ? JSON.parse(userJson) : null;
    userData.name = data.userName;
    userData.gender = data.gender;
    userData.dob = data.dob;
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setIsEditMode(false);
    
  }

  return (
    <div className={cx("profile-modal")} onClick={onClose}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          {isEditMode ? (
            <>
              <div className={cx("header-title")}>
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setIsEditPhoto(false);
                  }}
                  className={cx("icon-btn")}
                >
                  <IconWrapper icon={SlArrowLeft} size={16} color="#000" />
                </button>
                <h3>Cập nhật thông tin cá nhân</h3>
              </div>
              <button onClick={handleClose} className={cx("icon-btn")}>
                <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
              </button>
            </>
          ) : isEditPhoto ? (
            <>
              <div className={cx("header-title")}>
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setIsEditPhoto(false);
                  }}
                  className={cx("icon-btn")}
                >
                  <IconWrapper icon={SlArrowLeft} size={16} color="#000" />
                </button>
                <h3>Cập nhật ảnh đại diện</h3>
              </div>
              <button onClick={handleClose} className={cx("icon-btn")}>
                <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
              </button>
            </>
          ) : (
            <>
              <h3>Thông tin tài khoản</h3>
              <button onClick={handleClose} className={cx("icon-btn")}>
                <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
              </button>
            </>
          )}
        </div>

        {isEditMode ? (
          <>
            <div className={cx("modal-body")}>
              <div className={cx("name-info")}>
                <p>Tên hiển thị</p>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                />
              </div>
              <div className={cx("user-detail")}>
                <h3>Thông tin cá nhân</h3>
                <div className={cx("gender-radio-group")}>
                  <label className={cx("radio-label")}>
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={gender === true}
                      onChange={(e) => setGender(e.target.value === "male")}
                    />
                    <span>Nam</span>
                  </label>

                  <label className={cx("radio-label")}>
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={gender === false}
                      onChange={(e) => setGender(e.target.value === "male")}
                    />
                    <span>Nữ</span>
                  </label>
                </div>

                <p>Ngày sinh</p>
                <div className={cx("form-row")}>
                  <select
                    className={cx("custom-select")}
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(Number(e.target.value))}
                  >
                    {days.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  >
                    {months.map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className={cx("modal-footer")}>
              <button
                className={cx("cancel-btn")}
                onClick={() => setIsEditMode(false)}
              >
                Hủy
              </button>
              <button
                className={cx("update-btn")}
                onClick={handleUpdateUser}
              >
                Cập nhật
              </button>
            </div>
          </>
        ) : isEditPhoto ? (
          <div className={cx("edit-photo")}>
            <div className={cx("load-btn")}>
              <IconWrapper icon={IoImageOutline} color="#2F6AC0" />
              <label htmlFor="file-upload">
                <input id="file-upload" type="file" hidden />
                <p>Tải lên từ máy tính</p>
              </label>
            </div>
          </div>
        ) : (
          <>
            <div className={cx("modal-body")}>
              <div className={cx("header-info")}>
                <img src="https://res-zalo.zadn.vn/upload/media/2019/9/18/28_1568803270858_25195.jpg" />
                <div className={cx("user-info")}>
                  <div className={cx("user-avatar")}>
                    <UserAvatar imgUrl={user?.avatar ?? ""} size={80} />
                    <button
                      className={cx("change-img")}
                      onClick={() => setIsEditPhoto(true)}
                    >
                      <IconWrapper
                        icon={AiOutlineCamera}
                        size={20}
                        color="#000"
                      />
                    </button>
                  </div>
                  <div className={cx("user-name")}>
                    <h3>{user?.name}</h3>
                    <button
                      className={cx("icon-btn")}
                      onClick={() => setIsEditMode(true)}
                    >
                      <IconWrapper icon={CiEdit} size={20} color="#000" />
                    </button>
                  </div>
                </div>
              </div>
              <div className={cx("user-detail")}>
                <h3>Thông tin cá nhân</h3>
                <div className={cx("detail-item")}>
                  <span>Giới tính</span>
                  <p>{user?.gender ? "Nam" : "Nữ"}</p>
                </div>
                <div className={cx("detail-item")}>
                  <span>Ngày sinh</span>
                  <p>{formatDateToDDMMYYYY(user?.dob ?? "")}</p>
                </div>
                <div className={cx("detail-item")}>
                  <span>Điện thoại</span>
                  <p>{decodedToken.payload.phone}</p>
                </div>
                <div>
                  <span>
                    Chỉ bạn bè có lưu số điện thoại của bạn trong danh bạ máy
                    xem được số này
                  </span>
                </div>
              </div>
            </div>
            <div className={cx("modal-footer")}>
              <div
                className={cx("footer-btn")}
                onClick={() => setIsEditMode(true)}
              >
                <IconWrapper icon={CiEdit} size={26} color="#000" />
                <button>Cập nhật</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
