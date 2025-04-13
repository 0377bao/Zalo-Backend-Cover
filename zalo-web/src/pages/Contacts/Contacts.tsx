import classNames from "classnames/bind";
import styles from "./Contacts.module.scss";
import SearchBar from "components/SearchBar/SearchBar";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineUserAdd, PiUserList } from "../../components/icons/icons";
import { useDispatch, useSelector } from "react-redux";
import { setContactTab } from "features/contact/contactTabSlice";
import { RootState } from "app/store";

const cx = classNames.bind(styles);

function Contacts() {
  const dispatch = useDispatch();
  const selectedTab = useSelector(
    (state: RootState) => state.contactTab.selectedTab
  );
  const isSearchFocused = useSelector(
    (state: RootState) => state.cartMessage.isSearchFocused
  );

  return (
    <div className={cx("contact-container")}>
      <div className={cx("search-bar")}>
        <SearchBar />
      </div>
      {!isSearchFocused && (
        <div className={cx("contact-list")}>
          <div
            className={cx("contact-item", {
              active: selectedTab === "friend-list",
            })}
            onClick={() => dispatch(setContactTab("friend-list"))}
          >
            <IconWrapper icon={PiUserList} color="#000" />
            <p className={cx("title")}>Danh sách bạn bè</p>
          </div>
          <div
            className={cx("contact-item", {
              active: selectedTab === "friend-request",
            })}
            onClick={() => dispatch(setContactTab("friend-request"))}
          >
            <IconWrapper icon={AiOutlineUserAdd} color="#000" />
            <p className={cx("title")}>Lời mời kết bạn</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Contacts;
