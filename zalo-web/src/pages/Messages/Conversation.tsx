import classNames from "classnames/bind";
import styles from "./Conversation.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlineUsergroupAdd,
  BsPinAngle,
  FaRegBell,
  HiOutlineUsers,
  LuAlarmClock,
  MdOutlineReportProblem,
} from "components/icons/icons";
import { cartMessages, sharedMedia } from "data/data";
import CollapsibleSection from "components/CollapsibleSection/CollapsibleSection";

const cx = classNames.bind(styles);

type ConversationProps = {
  messageId: string | null;
};

function Conversation({ messageId }: ConversationProps) {
  const message = cartMessages.find((msg) => msg.id === messageId);

  if (!message) {
    return <div>No message selected.</div>;
  }

  return (
    <div className={cx("conversation-container")}>
      <div className={cx("header")}>
        <p>Conversation Info</p>
      </div>

      <div className={cx("main")}>
        <div className={cx("header-info")}>
          <UserAvatar imgUrl={message.imgUrl} />
          <div className={cx("name")}>
            <p>{message.name}</p>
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
                <IconWrapper
                  icon={AiOutlineUsergroupAdd}
                  size={20}
                  color="#000"
                />
              </div>
              <p>
                Create <br /> group
              </p>
            </div>
          </div>
        </div>

        <div className={cx("general-info")}>
          <div className={cx("general-info-item")}>
            <IconWrapper icon={LuAlarmClock} size={24} color="#000" />
            <p>Reminder board</p>
          </div>
          <div className={cx("general-info-item")}>
            <IconWrapper icon={HiOutlineUsers} size={24} color="#000" />
            <p>8 mutual groups</p>
          </div>
        </div>

        {/* <div className={cx("general-info")}>
          <CollapsibleSection title="Photos/Videos">
            <p>Danh sách ảnh & video...</p>
          </CollapsibleSection>
        </div>
        <div className={cx("general-info")}>
          <CollapsibleSection title="File">
            <p>Danh sách ảnh & video...</p>
          </CollapsibleSection>
        </div>
        <div className={cx("general-info")}>
          <CollapsibleSection title="Link">
            <p>Danh sách ảnh & video...</p>
          </CollapsibleSection>
        </div>
        <div className={cx("general-info")}>
          <CollapsibleSection title="Privacy Settings">
            <div className="privacy-content">
              <div className="setting-item">
                <span>Disappearing messages</span>
                <span className="status">Never</span>
              </div>
              <div className="setting-item">
                <span>Hide conversation</span>
                <label className="switch">
                  <input type="checkbox" />
                  <span className="slider"></span>
                </label>
              </div>
            </div>
          </CollapsibleSection>
        </div> */}

        {sharedMedia.map((media) => (
          <div className={cx("general-info")}>
            <CollapsibleSection key={media.id} title={media.title}>
              {media.children.map((child) => (
                <img key={child.id} src={child.urlImg} alt="media" />
              ))}
            </CollapsibleSection>
          </div>
        ))}

        <div className={cx("general-info")}>
          <div className={cx("general-info-item")}>
            <IconWrapper icon={MdOutlineReportProblem} size={24} color="#000" />
            <p>Report</p>
          </div>
          <div className={cx("general-info-item", "danger")}>
            <IconWrapper icon={AiOutlineDelete} size={24} color="#c31818" />
            <p>Delete chat history</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Conversation;
