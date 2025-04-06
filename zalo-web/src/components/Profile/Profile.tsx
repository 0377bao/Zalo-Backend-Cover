import classNames from "classnames/bind";
import styles from "./Profile.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, CiEdit, SlArrowLeft } from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useState } from "react";

const cx = classNames.bind(styles);

type ProfileProps = {
  isOpen: boolean;
  onClose: () => void;
};

function Profile({ isOpen, onClose }: ProfileProps) {
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  if (!isOpen) return null;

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
                  }}
                  className={cx("icon-btn")}
                >
                  <IconWrapper icon={SlArrowLeft} size={16} color="#000" />
                </button>
                <h3>Cặp nhật thông tin cá nhân</h3>
              </div>
              <button onClick={onClose} className={cx("icon-btn")}>
                <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
              </button>
            </>
          ) : (
            <>
              <h3>Thông tin tài khoản</h3>
              <button onClick={onClose} className={cx("icon-btn")}>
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
                <input type="text" value="Thúy Kiều" />
              </div>
              <div className={cx("user-detail")}>
                <h3>Thông tin cá nhân</h3>
                <div className={cx("gender-radio-group")}>
                  <label className={cx("radio-label")}>
                    <input type="radio" name="gender" value="male" />
                    <span>Nam</span>
                  </label>

                  <label className={cx("radio-label")}>
                    <input type="radio" name="gender" value="female" />
                    <span>Nữ</span>
                  </label>
                </div>

                <p>Ngày sinh</p>
                <div className={cx("form-row")}>
                  <select>
                    <option>Day</option>
                  </select>
                  <select>
                    <option>Month</option>
                  </select>
                  <select>
                    <option>Year</option>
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
              <button className={cx("update-btn")}>Cập nhật</button>
            </div>
          </>
        ) : (
          <>
            <div className={cx("modal-body")}>
              <div className={cx("header-info")}>
                <img src="https://res-zalo.zadn.vn/upload/media/2019/9/18/28_1568803270858_25195.jpg" />
                <div className={cx("user-info")}>
                  <UserAvatar
                    imgUrl="https://cellphones.com.vn/sforum/wp-content/uploads/2023/12/anh-dai-dien-zalo-21.jpg"
                    size={80}
                  />
                  <div className={cx("user-name")}>
                    <h3>Thúy Kiều</h3>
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
                  <p>Nữ</p>
                </div>
                <div className={cx("detail-item")}>
                  <span>Ngày sinh</span>
                  <p>13/03/2003</p>
                </div>
                <div className={cx("detail-item")}>
                  <span>Điện thoại</span>
                  <p>+84 123 456 789</p>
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
