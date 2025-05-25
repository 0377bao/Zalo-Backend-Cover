import classNames from "classnames/bind";
import styles from "./CartMessageItem.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useDispatch, useSelector } from "react-redux";
import { pinChat, selectMessage } from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";
import { CartMessageItemProps } from "data/data";
import { calculateTimeDifference } from "utils";
import { useEffect, useRef, useState } from "react";
import IconWrapper from "components/icons/IconWrapper";
import {
  FiExternalLink,
  HiMiniEllipsisHorizontal,
  TiPin,
} from "../../components/icons/icons";
import axiosInstance from "config/api";

const cx = classNames.bind(styles);

type ChatItemProps = {
  chatID: string;
  isPin: boolean;
};

function CartMessageItem({ chatCard, onClick }: CartMessageItemProps) {
  const dispatch = useDispatch();
  // lấy user từ redux
  const user = useSelector((state: RootState) => state.user);

  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );

  // Lấy count từ redux
  const count = useSelector((state: RootState) => {
    const chatItemCard = state.cartMessage.listChat.find(
      (item) => item.chatItem.chatID === chatCard.chatItem.chatID
    );

    // Kiểm tra nếu chatItemCard không tồn tại
    if (!chatItemCard) return 0;

    // Kiểm tra nếu người gửi là bản thân (bạn) thì không hiển thị count
    if (
      chatItemCard?.chatItem.member.some((mem) => mem.phone === user?.phone)
    ) {
      return 0; // Trả về 0 nếu tin nhắn là của bạn
    }

    // Nếu là người nhận, trả về count
    return chatItemCard?.count;
  });

  const isSelected = selectedMessageId === chatCard.chatItem.chatID;
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<string>("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // hàm xử lý khi click vào chatCard
  const handleClick: () => void = () => {
    dispatch(selectMessage(chatCard.chatItem.chatID));
    if (onClick) onClick();
  };

  // so sánh để tìm người mình nhắn tin
  const infoUser = chatCard.chatItem.member.find(
    (item) => item.phone !== user?.phone
  );

  // hàm xử lý khi click vào ghim chat
  const handlePinChat = () => {
    dispatch(pinChat({ chatID: selectedMessageId + "" }));
    setIsMenuOpen("");
    // Gửi yêu cầu ghim chat đến API
    if (!chatCard.chatItem.isPin) {
      const reponse = axiosInstance.post(
        `/chat-service/api/userEffectChat/pin-chat/${user?.userID}`,
        {
          chatID: selectedMessageId + "",
          phoneSender: user?.phone + "",
        }
      );
      reponse
        .then((res) => {
          console.log("Pin chat successful:", res.data);
        })
        .catch((error) => {
          console.error("Error pinning chat:", error);
        });
    }
    // Nếu chat đã được ghim, gửi yêu cầu bỏ ghim
    else {
      const reponse = axiosInstance.post(
        `/chat-service/api/userEffectChat/unPin-chat/${user?.userID}`,
        {
          chatID: selectedMessageId + "",
          phoneSender: user?.phone + "",
        }
      );
      reponse
        .then((res) => {
          console.log("Unpin chat successful:", res.data);
        })
        .catch((error) => {
          console.error("Error unpinning chat:", error);
        });
    }
  };

  return (
    <div
      className={cx("cart-message-item-container", { selected: isSelected })}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <UserAvatar
        imgUrl={
          chatCard.chatItem.typeChat === "group"
            ? chatCard.chatItem.avatar + ""
            : infoUser?.avatar + ""
        }
      />
      <div className={cx("content-container")}>
        <div className={cx("info", { highlighted: count > 0 })}>
          <p className={cx("name")}>
            {chatCard.chatItem.typeChat === "group"
              ? chatCard.chatItem.nameChat
              : chatCard.chatItem.typeChat === "single" &&
                infoUser &&
                infoUser.name
              ? infoUser?.name
              : "Không xác định"}
          </p>

          {isHovered ? (
            // <div className={cx("menu-dots")}>
              <button
                className={cx("unpin-btn")}
                onClick={() => {
                  setIsMenuOpen(chatCard.chatItem.chatID);
                }}
              >
                <IconWrapper
                  icon={HiMiniEllipsisHorizontal}
                  color="#000"
                  size={18}
                />
              </button>
            // </div>
          ) : chatCard.chatItem.listMessage.at(0)?.time ? (
            <p className={cx("time")}>
              {calculateTimeDifference(
                chatCard.chatItem.listMessage.at(0)?.time + ""
              )}
            </p>
          ) : null}

          {isMenuOpen === selectedMessageId && (
            <div className={cx("dropdown-menu")} ref={dropdownRef}>
              <div className={cx("dropdown-item")} onClick={handlePinChat}>
                <span>
                  {chatCard.chatItem.isPin
                    ? "Bỏ ghim hội thoại"
                    : "Ghim hội thoại"}
                </span>
              </div>
              {/* <div className={cx("dropdown-divider")} />
              <div className={cx("dropdown-item")}>
                <span>Ẩn trò chuyện</span>
              </div> */}
              <div className={cx("dropdown-divider")} />
              <div className={cx("dropdown-item", "delete")}>
                <span>Xóa hội thoại</span>
              </div>
            </div>
          )}
        </div>

        <div className={cx("time-container", { highlighted: count > 0 })}>
          <span className={cx("content")}>
            {" "}
            {chatCard.chatItem.listMessage.at(0)?.phoneSender.userID ===
            infoUser?.userID
              ? chatCard.chatItem.listMessage.at(0)?.phoneSender.name + ": "
              : chatCard.chatItem.listMessage.at(0)
              ? "Bạn : "
              : ""}
            {!chatCard.chatItem.listMessage.at(0)?.isMessageRevoke
              ? chatCard.chatItem.listMessage.at(0)?.content
              : "Tin nhắn đã bị thu hồi"}
          </span>

          <div className={cx("icon-container")}>
            {chatCard.count > 0 &&
              chatCard.chatItem.listMessage[0].phoneSender.phone !==
                user?.phone && (
                <div className={cx("count")}>
                  {chatCard.count > 5 ? "5+" : chatCard.count}
                </div>
              )}
            {chatCard.chatItem.isPin && (
              <IconWrapper icon={TiPin} color="#000" size={20} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartMessageItem;
