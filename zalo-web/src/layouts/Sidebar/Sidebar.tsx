import React, { useState } from "react";
import classNames from "classnames/bind";
import styles from "./Sidebar.module.scss";
import { Link } from "react-router-dom";
import { Tooltip } from "react-tooltip";
import UserAvatarWithMenu from "components/UserAvatar/UserAvatarWithMenu";
import {
  AiFillMessage,
  AiOutlineMessage,
  IoCheckbox,
  IoCheckboxOutline,
  IoSettings,
  IoSettingsOutline,
  MdOutlineCloudDone,
  MdOutlineCloudQueue,
  PiToolbox,
  PiToolboxFill,
  RiContactsBook3Fill,
  RiContactsBook3Line,
} from "../../components/icons/icons";
import IconWrapper from "../../components/icons/IconWrapper";

const cx = classNames.bind(styles);

const menuTop = [
  {
    id: 1,
    to: "/",
    icon: AiOutlineMessage,
    activeIcon: AiFillMessage,
    text: "Messages",
  },
  {
    id: 2,
    to: "/contacts",
    icon: RiContactsBook3Line,
    activeIcon: RiContactsBook3Fill,
    text: "Contacts",
  },
  {
    id: 3,
    to: "/todo",
    icon: IoCheckboxOutline,
    activeIcon: IoCheckbox,
    text: "To-Do",
  },
];

const menuBottom = [
  {
    id: 4,
    icon: MdOutlineCloudDone,
    activeIcon: MdOutlineCloudDone,
    text: "Zalo Cloud",
  },
  {
    id: 5,
    icon: MdOutlineCloudQueue,
    activeIcon: MdOutlineCloudQueue,
    text: "My Cloud",
  },
  { id: 6, icon: PiToolbox, activeIcon: PiToolboxFill, text: "Tools" },
  {
    id: 7,
    icon: IoSettingsOutline,
    activeIcon: IoSettings,
    text: "Settings",
  },
];

function Sidebar() {
  const [active, setActive] = useState<number | null>(1);

  const handleActive = (id: number) => {
    setActive(id);
  };

  return (
    <div className={cx("sidebar")}>
      <div className={cx("sidebarTop")}>
        <UserAvatarWithMenu imgUrl="https://i.pinimg.com/736x/b6/5e/ed/b65eed9bc16a890d4105fe285dbd81b1.jpg" />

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
                >
                  <IconWrapper
                    icon={active === item.id ? item.activeIcon : item.icon}
                    size={item.id === 0 ? 28 : 26}
                  />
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
                      icon={active === idMenuBottom ? item.activeIcon : item.icon}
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
