import React, { useEffect, useRef, useState, useCallback } from "react";
import classNames from "classnames/bind";
import styles from "./user-avatar-with-menu.module.scss";
import UserAvatar from "./UserAvatar";
import { FiExternalLink } from "components/icons/icons";
import IconWrapper from "components/icons/IconWrapper";
import Profile from "components/Profile/Profile";
import { UserProps } from "data/data";

const cx = classNames.bind(styles);

type AvatarWithMenuProps = {
  imgUrl: string;
  size?: number;
  borderColor?: string;

};

const AvatarWithMenu: React.FC<AvatarWithMenuProps> = ({
  imgUrl,
  size = 50,
  borderColor = "#C5C7CA",

}) => {
  const storedUser = localStorage.getItem("user");
  const user: UserProps = storedUser ? JSON.parse(storedUser) : null;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Tối ưu toggle menu bằng useCallback
  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleClickProfile = () => {
    setIsProfileOpen((prev) => !prev);
    setIsMenuOpen(false);
  };

  return (
    <div className={cx("menu-container")}>
      <div ref={avatarRef} onClick={toggleMenu}>
        <UserAvatar imgUrl={imgUrl} size={size} borderColor={borderColor} />
      </div>

      {isMenuOpen && (
        <div ref={menuRef} className={cx("dropdown-menu")}>
          <div className={cx("dropdown-header")}>{user?.name}</div>
          <div className={cx("dropdown-divider")} />

          <div className={cx("dropdown-item")}>
            <span>Nâng cấp tài khoản</span>
            <IconWrapper icon={FiExternalLink} size={20} color={"#233450"} />
          </div>
          <div className={cx("dropdown-item")} onClick={handleClickProfile}>
            <span>Hồ sơ của bạn</span>
          </div>
          <div className={cx("dropdown-item")}>
            <span>Cài đặt</span>
          </div>
          {/* <div className={cx("dropdown-divider")} />
          <div className={cx("dropdown-item")}>
            <span>Đăng xuất</span>
          </div> */}
        </div>
      )}

      <Profile isOpen={isProfileOpen} onClose={handleClickProfile} userData={user}/>
    </div>
  );
};

export default AvatarWithMenu;
