import classNames from "classnames/bind";
import styles from "./SearchBar.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import {
  IoSearchOutline,
  AiOutlineUsergroupAdd,
  AiOutlineUserAdd,
} from "components/icons/icons";

const cx = classNames.bind(styles);

function SearchBar() {
  return (
    <div className={cx("search-bar-container")}>
      <div className={cx("search-bar-wrapper")}>
        <div className={cx("search-bar")}>
          <IconWrapper icon={IoSearchOutline} size={20} color="#000" />
          <input type="search" placeholder="Search" />
        </div>
        <div className={cx("add-user")}>
          <IconWrapper icon={AiOutlineUserAdd} size={20} color="#000" />
        </div>
        <div className={cx("add-group")}>
          <IconWrapper icon={AiOutlineUsergroupAdd} size={20} color="#000" />
        </div>
      </div>
    </div>
  );
}

export default SearchBar;
