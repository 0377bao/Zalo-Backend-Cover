import classNames from "classnames/bind";
import styles from "./Conversation.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineEdit, AiOutlineUsergroupAdd, BsPinAngle, FaRegBell, HiOutlineUsers, LuAlarmClock } from "components/icons/icons";

const cx = classNames.bind(styles);

function Conversation() {
  return (
    <div className={cx("conversation-container")}>
      <div className={cx("header")}>
        <p>Conversation Info</p>
      </div>

      <div className={cx("main")}>
        <div className={cx("header-info")}>
          <UserAvatar imgUrl="https://s120-ava-talk.zadn.vn/6/b/3/4/3/120/4f6d5874590954d04842fc06927faacf.jpg" />
          <div className={cx("name")}>
            <p>Thúy Kiều</p>
            <div className={cx("icon")}>
              <IconWrapper icon={AiOutlineEdit} size={16} color="#000" />
            </div>
          </div>
          <div className={cx("tools")}>
            <div className={cx("tool-item")}>
              <div className={cx("icon")}>
                <IconWrapper icon={FaRegBell} size={20} color="#000" />
              </div>
              <p>Mute</p>
            </div>
            <div className={cx("tool-item")}>
              <div className={cx("icon")}>
                <IconWrapper icon={BsPinAngle} size={20} color="#000" />
              </div>
              <p>Pin</p>
            </div>
            <div className={cx("tool-item")}>
              <div className={cx("icon")}>
                <IconWrapper icon={AiOutlineUsergroupAdd} size={20} color="#000" />
              </div>
              <p>Create <br/> group</p>
            </div>
          </div>
        </div>

        <div className={cx("general-info")}>
          <div className={cx("general-info-item")}>
            <IconWrapper icon={LuAlarmClock} size={24} color="#000" />
            <p>Created 1 hour ago</p>
          </div>
          <div className={cx("general-info-item")}>
            <IconWrapper icon={HiOutlineUsers} size={24} color="#000" />
            <p>Created 1 hour ago</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Conversation;
