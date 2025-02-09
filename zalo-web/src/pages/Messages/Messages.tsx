import classNames from "classnames/bind";
import styles from "./Messages.module.scss";
import SearchBar from "components/SearchBar/SearchBar";
import IconWrapper from "components/icons/IconWrapper";
import {
  IoIosArrowDown,
  HiMiniEllipsisHorizontal,
} from "components/icons/icons";
import CartMessage from "components/CartMessage/CartMessage";
import { useDispatch, useSelector } from "react-redux";
import { setActiveTab } from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";

const cx = classNames.bind(styles);

function Messages() {
  const dispatch = useDispatch();
  const activeTab = useSelector(
    (state: RootState) => state.cartMessage.activeTab
  );

  const handleTabChange = (tab: "all" | "unread") => {
    dispatch(setActiveTab(tab));
  };

  return (
    <div className={cx("messages-container")}>
      <div>
        <SearchBar />
        <div className={cx("tabs-main")}>
          <div className={cx("tab-main-left")}>
            <button
              className={cx("tab-button", { active: activeTab === "all" })}
              onClick={() => handleTabChange("all")}
            >
              All
            </button>
            <button
              className={cx("tab-button", { active: activeTab === "unread" })}
              onClick={() => handleTabChange("unread")}
            >
              Unread
            </button>
            {/* <div className={cx("tab-indicator", activeTab)} /> */}
          </div>
          <div className={cx("tab-main-right")}>
            <div className={cx("labels")}>
              <span>Labels</span>
              <IconWrapper icon={IoIosArrowDown} size={18} color="#000" />
            </div>
            <div className={cx("more")}>
              <IconWrapper
                icon={HiMiniEllipsisHorizontal}
                size={18}
                color="#000"
              />
            </div>
          </div>
        </div>
      </div>

      <div className={cx("messages-content")}>
        <CartMessage />
      </div>
    </div>
  );
}

export default Messages;
