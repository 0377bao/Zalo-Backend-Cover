import classNames from "classnames/bind";
import styles from "./Messages.module.scss";
import SearchBar from "components/SearchBar/SearchBar";
import IconWrapper from "components/icons/IconWrapper";
import {
  IoIosArrowDown,
  HiMiniEllipsisHorizontal,
  MdCheckBox,
  MdCheckBoxOutlineBlank,
  MdLabel,
  TbUserQuestion,
} from "components/icons/icons";
import CartMessage from "components/CartMessage/CartMessage";
import { useDispatch, useSelector } from "react-redux";
import { setActiveTab } from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";
import { useEffect, useRef, useState } from "react";

const cx = classNames.bind(styles);

function Messages() {
  const dispatch = useDispatch();

  const activeTab = useSelector(
    (state: RootState) => state.cartMessage.activeTab
  );

  const handleTabChange = (tab: "all" | "unread") => {
    dispatch(setActiveTab(tab));
  };

  const isSearchFocused = useSelector(
    (state: RootState) => state.cartMessage.isSearchFocused
  );

  const [isOpenLabel, setIsOpenLabel] = useState(false);
  const labelRef = useRef<HTMLDivElement>(null);
  const [isLabelChecked, setIsLabelChecked] = useState(false);

  const toggleLabel = () => {
    setIsOpenLabel((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        labelRef.current &&
        !labelRef.current.contains(event.target as Node)
      ) {
        setIsOpenLabel(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className={cx("messages-container")}>
      <SearchBar />
      {!isSearchFocused ? (
        <>
          <div>
            <div className={cx("tabs-main")}>
              <div className={cx("tab-main-left")}>
                <button
                  className={cx("tab-button", { active: activeTab === "all" })}
                  onClick={() => handleTabChange("all")}
                >
                  All
                </button>
                <button
                  className={cx("tab-button", {
                    active: activeTab === "unread",
                  })}
                  onClick={() => handleTabChange("unread")}
                >
                  Unread
                </button>
                {/* <div className={cx("tab-indicator", activeTab)} /> */}
              </div>

              {/* <div className={cx("tab-main-right")}>
                <div
                  className={cx("labels", { "labels-active": isOpenLabel })}
                  onClick={toggleLabel}
                >
                  <span>Labels</span>
                  <IconWrapper
                    icon={IoIosArrowDown}
                    size={18}
                    color={isOpenLabel ? "#005ae0" : "#000"}
                  />
                </div>

                {isOpenLabel && (
                  <div ref={labelRef} className={cx("dropdown-lable")}>
                    <div className={cx("dropdown-title")}>By label</div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper icon={MdLabel} size={20} color="#FAC000" />
                      <span>Học tập</span>
                    </div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper icon={MdLabel} size={20} color="#D91B1B" />
                      <span>Khách hàng</span>
                    </div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper icon={MdLabel} size={20} color="#4BC377" />
                      <span>Gia đình</span>
                    </div>
                    <div className={cx("dropdown-item")}>
                      <IconWrapper
                        icon={MdCheckBoxOutlineBlank}
                        size={20}
                        color="#B5B5B5"
                      />
                      <IconWrapper
                        icon={TbUserQuestion}
                        size={20}
                        color="#000"
                      />
                      <span>Message from stranger</span>
                    </div>
                    <div className={cx("dropdown-divider")} />
                    <div className={cx("dropdown-item")}>Manage label</div>
                  </div>
                )}

                <div className={cx("more")}>
                  <IconWrapper
                    icon={HiMiniEllipsisHorizontal}
                    size={18}
                    color="#000"
                  />
                </div>
              </div> */}
            </div>
          </div>

          <div className={cx("messages-content")}>
            <CartMessage />
          </div>
        </>
      ) : null}
    </div>
  );
}

export default Messages;
