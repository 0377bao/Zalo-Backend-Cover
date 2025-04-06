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
  setInputFocused,
  setSearchFocused,
} from "features/cartMessage/cartMessageSlice";
import { RootState } from "app/store";

const cx = classNames.bind(styles);

function SearchBar() {
  const dispatch = useDispatch();

  const isSearchFocused = useSelector(
    (state: RootState) => state.cartMessage.isSearchFocused
  );

  const isInputFocused = useSelector(
    (state: RootState) => state.cartMessage.isInputFocused
  );

  return (
    <div className={cx("search-bar-container")}>
      <div className={cx("search-bar-wrapper")}>
        <div className={cx("search-bar", { focused: isInputFocused })}>
          <IconWrapper icon={IoSearchOutline} size={20} color="#000" />
          <input
            type="search"
            placeholder="Tìm kiếm"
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
            <div className={cx("add-group")}>
              <IconWrapper
                icon={AiOutlineUsergroupAdd}
                size={20}
                color="#000"
              />
            </div>
          </>
        ) : (
          <div
            className={cx("btn-close")}
            onClick={() => dispatch(setSearchFocused(false))}
          >
            <p>Đóng</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
