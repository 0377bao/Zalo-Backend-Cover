import React, { useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import styles from "./user-avatar-with-menu.module.scss";
import UserAvatar from "./UserAvatar";

const cx = classNames.bind(styles);

// Props của AvatarWithMenu sẽ bao gồm các props của UserAvatar (lấy từ React.ComponentProps)
type AvatarWithMenuProps = React.ComponentProps<typeof UserAvatar>;

function AvatarWithMenu({
  imgUrl,
  size = 50,
  borderColor = "#C5C7CA",
}: AvatarWithMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target as Node) &&
      avatarRef.current &&
      !avatarRef.current.contains(e.target as Node)
    ) {
      setIsMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className={cx("avatar-menu-container")}>
      <div ref={avatarRef} onClick={toggleMenu}>
        <UserAvatar imgUrl={imgUrl} size={size} borderColor={borderColor} />
      </div>

      {isMenuOpen && (
        <div ref={menuRef} className={cx("menu")}>
          <div>
            <p>Name</p>
          </div>
          <ul>
            <li>Profile</li>
            <li>Settings</li>
            <li>Log out</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default AvatarWithMenu;
