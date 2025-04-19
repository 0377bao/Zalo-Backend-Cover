import classNames from "classnames/bind";
import styles from "./SearchBar.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import {
  IoSearchOutline,
  AiOutlineUsergroupAdd,
  AiOutlineUserAdd,
} from "components/icons/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  selectMessage,
  setInputFocused,
  setSearchFocused,
} from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";
import { useState } from "react";
import axiosInstance from "config/api";
import RightMessage from "pages/Messages/RightMessage";
import { DataNotFriend } from "data/data";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { getInitials } from "utils";
import CreateGroup from "components/CreateGroup/CreateGroup";

const cx = classNames.bind(styles);

let ItemNotFriend: DataNotFriend = {
  avata: "",
  nameChat: "",
};

function SearchBar() {
  const dispatch = useDispatch();
  const isSearchFocused = useSelector(
    (state: RootState) => state.cartMessage.isSearchFocused
  );
  const isInputFocused = useSelector(
    (state: RootState) => state.cartMessage.isInputFocused
  );
  const listChat = useSelector(
    (state: RootState) => state.cartMessage.listChat
  );
  const selectedMessageId = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );
  const [searchText, setSearchText] = useState<string>("");
  const [userFound, setUserFound] = useState<any | null>(null);
  const [showAddGroup, setShowAddGroup] = useState<boolean>(false);

  const handleSearch = async (text: string) => {
    setSearchText(text);
    if (!text) {
      setUserFound(null);
      return;
    }
    if (text.length < 9) {
      setUserFound(null);
      return;
    }
    const userFound = await axiosInstance
      .get(`/user-service/api/user/getDetailUserByPhone/${text}`)
      .then((res) => {
        if (res.status === 200 && res.data.status === "OK") {
          return res.data.data;
        } else {
          return null;
        }
      });
    setUserFound(userFound);
  };

  const handleClear = () => {
    setSearchText("");
    setUserFound(null);
  };

  return (
    <div className={cx("search-bar-container")}>
      <div className={cx("search-bar-wrapper")}>
        <div className={cx("search-bar", { focused: isInputFocused })}>
          <IconWrapper icon={IoSearchOutline} size={20} color="#000" />
          <input
            type="search"
            placeholder="Tìm kiếm"
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => {
              dispatch(setInputFocused(true));
              dispatch(setSearchFocused(true));
            }}
            onBlur={() => dispatch(setInputFocused(false))}
          />
        </div>

        {!isSearchFocused ? (
          <>
            <div className={cx("add-user")}>
              <IconWrapper icon={AiOutlineUserAdd} size={20} color="#000" />
            </div>
            <div
              className={cx("add-group")}
              onClick={() => setShowAddGroup(true)}
            >
              <IconWrapper
                icon={AiOutlineUsergroupAdd}
                size={20}
                color="#000"
              />
            </div>
            {showAddGroup && (
              <CreateGroup
                onClose={() => {
                  setShowAddGroup(false);
                }}
              />
            )}
          </>
        ) : (
          <div
            className={cx("btn-close")}
            onClick={() => {
              dispatch(setSearchFocused(false));
              handleClear();
              if (selectedMessageId) {
                const selectedChat = listChat.find(
                  (chat) => chat.chatItem.chatID === selectedMessageId
                );
                if (!selectedChat) {
                  dispatch(selectMessage(null));
                }
              }
            }}
          >
            <p>Đóng</p>
          </div>
        )}
      </div>

      {searchText && (
        <div className={cx("search-result")}>
          <p className={cx("label")}>Tìm bạn qua số điện thoại:</p>
          {userFound ? (
            <div
              className={cx("user-card")}
              onClick={() => {
                ItemNotFriend.avata = userFound.avatar;
                ItemNotFriend.nameChat = userFound.name;
                const chat = listChat.find((chat) =>
                  chat.chatItem.member.find(
                    (member) => member.phone === searchText
                  )
                );
                if (chat) {
                  dispatch(selectMessage(chat.chatItem.chatID));
                } else {
                  dispatch(selectMessage(searchText));
                }
                // return <RightMessage dataNotFriend={ItemNotFriend} />;
              }}
            >
              <div className={cx("avatar-container")}>
                {userFound.avatar ? (
                  <UserAvatar imgUrl={userFound.avatar} />
                ) : (
                  <span className={cx("avatar")}>
                    {getInitials(userFound.name)}
                  </span>
                )}
              </div>
              <div className={cx("info")}>
                <p className={cx("name")}>{userFound.name}</p>
                <p>
                  Số điện thoại:{" "}
                  <span className={cx("phone")}>{searchText}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className={cx("not-found")}>
              <p>Không tìm thấy người dùng.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
