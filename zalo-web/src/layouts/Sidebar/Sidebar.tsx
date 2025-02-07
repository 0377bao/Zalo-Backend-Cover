import React, { useState } from "react";
import classNames from "classnames/bind";
import styles from "./Sidebar.module.scss";
import { Link } from "react-router-dom";
import { Tooltip } from "react-tooltip";
import UserAvatarWithMenu from "components/UserAvatar/UserAvatarWithMenu";
import IconWrapper from "../../components/icons/IconWrapper";
import { useSelector } from "react-redux";
import { RootState } from "app/store";
import { menuBottom, menuTop } from "data/data";

const cx = classNames.bind(styles);

function Sidebar() {
  const [active, setActive] = useState<number | null>(1);

  const messageCount = useSelector((state: RootState) =>
    state.cartMessage.messages.reduce((total, item) => total + item.count, 0)
  );

  const handleActive = (id: number) => {
    setActive(id);
  };

  return (
    <div className={cx("sidebar")}>
      <div className={cx("sidebarTop")}>
        <UserAvatarWithMenu imgUrl="https://cellphones.com.vn/sforum/wp-content/uploads/2023/12/anh-dai-dien-zalo-21.jpg" />

        <ul className={cx("menu")}>
          {menuTop.map((item) => (
            <li
              key={item.id}
              className={cx("menuItem", {
                active: active === item.id ? "active" : "",
              })}
              onClick={() => handleActive(item.id)}
            >
              <Link to={item.to}>
                <div
                  data-tooltip-id={`tooltip-${item.id}`}
                  data-tooltip-content={item.text}
                  className={cx("iconWrapper")}
                >
                  <IconWrapper
                    icon={active === item.id ? item.activeIcon : item.icon}
                    size={item.id === 0 ? 28 : 26}
                  />
                  {item.id === 1 && messageCount > 0 && (
                    <span className={cx("badge")}>
                      {messageCount > 5 ? "5+" : messageCount}
                    </span>
                  )}
                </div>
                <Tooltip
                  id={`tooltip-${item.id}`}
                  place="right"
                  delayShow={300}
                  className={cx("tooltip")}
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className={cx("sidebarBottom")}>
        <ul className={cx("menu")}>
          {menuBottom.map((item) => {
            const idMenuBottom = item.id + menuTop.length;
            return (
              <li
                key={idMenuBottom}
                className={cx("menuItem", {
                  active: active === idMenuBottom ? "active" : "",
                })}
                onClick={() => handleActive(idMenuBottom)}
              >
                <div>
                  <div
                    data-tooltip-id={`tooltip-${idMenuBottom}`}
                    data-tooltip-content={item.text}
                  >
                    <IconWrapper
                      icon={
                        active === idMenuBottom ? item.activeIcon : item.icon
                      }
                    />
                  </div>
                  <Tooltip
                    id={`tooltip-${idMenuBottom}`}
                    place="right"
                    delayShow={300}
                    className={cx("tooltip")}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default Sidebar;
