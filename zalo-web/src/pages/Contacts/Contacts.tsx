import classNames from "classnames/bind";
import styles from "./Contacts.module.scss";
import SearchBar from "components/SearchBar/SearchBar";

const cx = classNames.bind(styles);

function Contacts() {
  return (
    <div className={cx("contact-container")}>
      <div className={cx("search-bar")}>
        <SearchBar />
      </div>
    </div>
  );
}

export default Contacts;
