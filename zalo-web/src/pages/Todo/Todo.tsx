import classNames from "classnames/bind";
import styles from "./Todo.module.scss";
import SearchBar from "components/SearchBar/SearchBar";

const cx = classNames.bind(styles);

function todo() {
  return (
    <div className={cx("todo-container")}>
      <div className={cx("search-bar")}>
        <SearchBar />
      </div>
      <div className={cx("todo-content")}>
        <p>Todo List</p>
      </div>
    </div>
  );
}

export default todo;
