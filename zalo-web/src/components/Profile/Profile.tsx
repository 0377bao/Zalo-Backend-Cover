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
import { useEffect, useMemo, useState } from "react";
import { formatDateToDDMMYYYY } from "utils";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import api from "config/api";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { updateUser } from "features/user/userSlice";
import PopupNotification from "components/Popup/PopupNotification";

const cx = classNames.bind(styles);

type ProfileProps = {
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
  { length: 100 },
  (_, i) => new Date().getFullYear() - 14 - i
);
const months: string[] = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0")
);
function getDaysInMonth(month: number, year: number): number[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => i + 1);
}

function Profile({ isOpen, onClose }: ProfileProps) {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  // lấy accessToken từ localStorage
  const accessToken: any = localStorage.getItem("accessToken");
  // giải mã accessToken để lấy thông tin người dùng
  let decodedToken;
  if (accessToken) {
    decodedToken = jwtDecode<TokenPayload>(accessToken);
  }

  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  const dob = new Date(user?.dob ?? "");
  const [selectedYear, setSelectedYear] = useState<number>(dob.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<string>(
    dob.getMonth() + 1 < 10 ? `0${dob.getMonth() + 1}` : `${dob.getMonth() + 1}`
  );
  const [selectedDay, setSelectedDay] = useState<number>(dob.getDate());

  const [gender, setGender] = useState<boolean>(user?.gender ?? false);
  const [name, setName] = useState<string>(user?.name ?? "");
  const [nameError, setNameError] = useState<string>("");
  const [isEditPhoto, setIsEditPhoto] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // popup thông báo
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState<
    "success" | "error" | "info" | "confirm"
  >("info");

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

  // kiểm tra xem có thay đổi thông tin hay không
  const isChanged =
    name !== user?.name ||
    gender !== user?.gender ||
    selectedDay !== new Date(user?.dob).getDate() ||
    selectedMonth !==
      (new Date(user?.dob).getMonth() + 1 < 10
        ? `0${new Date(user?.dob).getMonth() + 1}`
        : `${new Date(user?.dob).getMonth() + 1}`) ||
    selectedYear !== new Date(user?.dob).getFullYear();

  // Kiểm tra dữ liệu đầu vào
  const validateInput = () => {
    if (name.length === 0) {
      setNameError("Bạn chưa nhập tên");
      return false;
    }
    if (/\d/.test(name)) {
      setNameError("Tên không được chứa số");
      return false;
    }
    if (!selectedDay || !selectedMonth || !selectedYear) {
      setNameError("Bạn chưa chọn ngày sinh");
      return false;
    }
    return true;
  };

  // cập nhật thông tin người dùng
  const handleUpdateUser = async () => {
    if (!validateInput()) return;

    const formData = new FormData();
    formData.append("userName", name);
    formData.append("gender", gender.toString());
    formData.append(
      "dob",
      new Date(`${selectedYear}-${selectedMonth}-${selectedDay}`).toISOString()
    );

    if (selectedFile) {
      formData.append("avatar", selectedFile);
    }

    console.log("dữ liệu gửi");
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }

    try {
      const res = await axios.post(
        `http://localhost:3000/user-service/api/user/update/${Number(
          user?.userID
        )}`,
        formData,
        {
          headers: {
            token: `Bearer ${accessToken}`,
          },
        }
      );

      if (res.status === 200 && res.data.status === "OK") {
        const updatedUser = res.data.userNew;

        setPopupMessage("Cập nhật thông tin thành công");
        setPopupType("success");
        setIsPopupOpen(true);

        // 👇 Cập nhật Redux store
        dispatch(updateUser(updatedUser));
        reset();
      }
    } catch (error) {
      console.log(error);
      setPopupMessage("Cập nhật thông tin thất bại");
      setPopupType("error");
      setIsPopupOpen(true);
    }
  };

  // đóng modal
  const handleClose = () => {
    reset();
    onClose();
  };

  // reset lại thông tin khi đóng modal
  const reset = () => {
    setName(user?.name ?? "");
    setGender(user?.gender ?? false);
    setSelectedYear(dob.getFullYear());
    setSelectedMonth(
      dob.getMonth() + 1 < 10
        ? `0${dob.getMonth() + 1}`
        : `${dob.getMonth() + 1}`
    );
    setSelectedDay(dob.getDate());
    setNameError("");
    setIsEditPhoto(false);
    setSelectedFile(null);
    setIsEditMode(false);
  };

  return (
    <div className={cx("profile-modal")} onClick={handleClose}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          {isEditMode ? (
            <>
              <div className={cx("header-title")}>
                <button onClick={reset} className={cx("icon-btn")}>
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
                <button onClick={reset} className={cx("icon-btn")}>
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
          <div className={cx("edit-info")}>
            <div className={cx("modal-body")}>
              <div className={cx("name-info")}>
                <p>Tên hiển thị</p>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    const value = e.target.value;
                    setName(value);

                    if (value.length === 0) {
                      setNameError("Bạn chưa nhập tên");
                    } else if (/\d/.test(value)) {
                      setNameError("Tên không được chứa số");
                    } else {
                      setNameError("");
                    }
                  }}
                />
                {nameError && <p className={cx("input-error")}>{nameError}</p>}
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
              {/* <button
                className={cx("cancel-btn")}
                onClick={() => {
                  setIsEditMode(false);
                }}
              >
                Hủy
              </button> */}
              <button
                className={cx("update-btn")}
                onClick={handleUpdateUser}
                disabled={
                  !isChanged ||
                  !name ||
                  !selectedDay ||
                  !selectedMonth ||
                  !selectedYear ||
                  nameError.length > 0
                }
              >
                Cập nhật
              </button>
            </div>
          </div>
        ) : isEditPhoto ? (
          <div className={cx("edit-photo")}>
            <div className={cx("load-btn")}>
              <IconWrapper icon={IoImageOutline} color="#2F6AC0" />
              <label htmlFor="file-upload">
                <input
                  id="file-upload"
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setSelectedFile(e.target.files[0]);
                    }
                  }}
                />
                <p>Tải lên từ máy tính</p>
              </label>
            </div>

            {selectedFile && (
              <div className={cx("preview-img")}>
                <UserAvatar
                  imgUrl={URL.createObjectURL(selectedFile)}
                  size={100}
                />
                <button className={cx("update-btn")} onClick={handleUpdateUser}>
                  Cập nhật
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className={cx("modal-body")}>
              <div className={cx("header-info")}>
                <img
                  src={
                    user?.background
                      ? user.background
                      : "https://res-zalo.zadn.vn/upload/media/2019/9/18/28_1568803270858_25195.jpg"
                  }
                />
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

      {/* Hiển thị thông báo popup */}
      <PopupNotification
        message={popupMessage}
        type={popupType}
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
    </div>
  );
}

export default Profile;
