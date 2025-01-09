import React from "react";
import classNames from "classnames/bind";
import styles from "./RightMessage.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import {
  AiOutlineFontColors,
  AiOutlineUsergroupAdd,
  BsCameraVideo,
  BsLayoutSidebarReverse,
  FaRegAddressCard,
  GoSmiley,
  HiMiniEllipsisHorizontal,
  IoImageOutline,
  IoIosSearch,
  IoIosThumbsUp,
  LuSticker,
  MdOutlineQuickreply,
  SlPaperClip,
  TbLayoutSidebarRightFilled,
} from "components/icons/icons";
import Conversation from "./Conversation";

const cx = classNames.bind(styles);

function RightMessage() {
  const [isConversationVisible, setIsConversationVisible] =
    React.useState(true);

  const handleConversationVisible: () => void = () => {
    setIsConversationVisible(!isConversationVisible);
  };

  return (
    <div className={cx("wrapper")}>
      <div
        className={cx("right-message-container", {
          isConversationVisible: !isConversationVisible,
        })}
      >
        <div className={cx("header")}>
          <div className={cx("infor")}>
            <UserAvatar imgUrl="https://s120-ava-talk.zadn.vn/6/b/3/4/3/120/4f6d5874590954d04842fc06927faacf.jpg" />
            <div className={cx("name-status")}>
              <p className={cx("name")}>Thúy Kiều</p>
              <p className={cx("status")}>Last seen 1 hour ago</p>
            </div>
          </div>
          <div className={cx("function")}>
            <div className={cx("icon")}>
              <IconWrapper
                icon={AiOutlineUsergroupAdd}
                size={20}
                color="#000"
              />
            </div>
            <div className={cx("icon")}>
              <IconWrapper icon={BsCameraVideo} size={20} color="#000" />
            </div>
            <div className={cx("icon")}>
              <IconWrapper icon={IoIosSearch} size={20} color="#000" />
            </div>
            <div
              className={cx("icon", {
                isConversationVisible: isConversationVisible ? "active" : "",
              })}
              onClick={handleConversationVisible}
            >
              <IconWrapper
                icon={TbLayoutSidebarRightFilled}
                size={20}
                color={isConversationVisible ? "#005AE0" : "#000"}
              />
            </div>
          </div>
        </div>

        <div className={cx("message-container")}></div>

        <div className={cx("chat-container")}>
          <div className={cx("chat-bar")}>
            <div className={cx("icons")}>
              <div className={cx("icon")}>
                <IconWrapper icon={LuSticker} size={20} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper icon={IoImageOutline} size={20} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper icon={SlPaperClip} size={20} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper icon={FaRegAddressCard} size={20} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper
                  icon={AiOutlineFontColors}
                  size={20}
                  color="#000"
                />
              </div>
              <div className={cx("icon")}>
                <IconWrapper
                  icon={MdOutlineQuickreply}
                  size={20}
                  color="#000"
                />
              </div>
              <div className={cx("icon")}>
                <IconWrapper
                  icon={HiMiniEllipsisHorizontal}
                  size={20}
                  color="#000"
                />
              </div>
            </div>
          </div>

          <div className={cx("chat-input")}>
            <textarea
              placeholder="Type a message"
              className={cx("textarea")}
              onInput={(event) => {
                const target = event.currentTarget as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = `${target.scrollHeight}px`;
              }}
            />
            <div className={cx("icons")}>
              <div className={cx("icon")}>
                <IconWrapper icon={GoSmiley} size={22} color="#000" />
              </div>
              <div className={cx("icon")}>
                <IconWrapper icon={IoIosThumbsUp} size={24} color="#F8A229" />
              </div>
            </div>
          </div>
        </div>
      </div>
      {isConversationVisible && <Conversation />}
    </div>
  );
}

export default RightMessage;
