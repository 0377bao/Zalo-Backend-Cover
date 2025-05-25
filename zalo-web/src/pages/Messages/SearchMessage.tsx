import classNames from "classnames/bind";
import styles from "./SearchMessage.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { IoSearchOutline } from "components/icons/icons";
import { useEffect, useState } from "react";
import { SreachResult } from "data/data";
import axiosInstance from "config/api";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import { clearSearchMessage, sreachMessage } from "features/cartMessage/cartMessageSlice";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { calculateTimeDifference } from "utils";

const cx = classNames.bind(styles);

function SearchMessage() {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [listResults, setListResults] = useState<SreachResult[]>([]);
  const user = useSelector((state: RootState) => state.user);
  const chatID = useSelector(
    (state: RootState) => state.cartMessage.selectedMessageId
  );
  const dispatch = useDispatch();

  // tìm kiếm tin nhắn
  const handleSearch = async () => {
    if (searchQuery.trim()) {
      console.log("chatID", chatID);
      console.log("user", user);
      console.log("searchQuery", searchQuery);

      try {
        const response = await axiosInstance.post(
          `/chat-service/api/message/search-message/${user?.userID}`,
          {
            chatID: chatID,
            phoneSender: user?.phone,
            content: searchQuery,
            skipItem: 0,
          }
        );
        console.log("response", response.data);
        setListResults(response.data.data);
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    } else {
      setListResults([]);
      dispatch(clearSearchMessage());
    }
  };

  useEffect(() => {
    console.log("Results updated:", listResults);
  }, [listResults]);

  // Xử lý sự kiện khi click vào một tin nhắn trong kết quả tìm kiếm
  const handleClickSearchMessage = (messageID: string) => () => {
    console.log("Clicked message ID:", messageID);
    dispatch(sreachMessage({ keyword: searchQuery, messageId: messageID }));
  };

  return (
    <div className={cx("search-message")}>
      <div className={cx("header")}>
        <p>Tìm kiếm trong trò chuyện</p>
      </div>

      <div className={cx("search-bar", { focused: isFocused })}>
        <IconWrapper icon={IoSearchOutline} size={20} color="#000" />
        <input
          type="search"
          placeholder="Tìm kiếm"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => setSearchQuery(e.target.value)}
          value={searchQuery}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
        />
      </div>

      <div className={cx("results")}>
        {listResults.length > 0 ? (
          listResults.map((result, index) => (
            <div
              key={index}
              className={cx("result-item")}
              onClick={handleClickSearchMessage(result.messageID)}
            >
              <div>
                <UserAvatar imgUrl={result.phoneSender.avatar + ""} size={40} />
              </div>
              <div className={cx("result-details")}>
                <div className={cx("result-header")}>
                  <p className={cx("result-name")}>{result.phoneSender.name}</p>
                  <span className={cx("result-time")}>{calculateTimeDifference(result.time)}</span>
                </div>
                <p className={cx("result-content")}>{result.content}</p>
              </div>
            </div>
          ))
        ) : (
          <p className={cx("no-results")}>Không có kết quả tìm kiếm</p>
        )}
      </div>
    </div>
  );
}

export default SearchMessage;
