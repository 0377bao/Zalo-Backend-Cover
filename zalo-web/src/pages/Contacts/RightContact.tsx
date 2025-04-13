import { RootState } from "app/store";
import { useSelector } from "react-redux";
import classNames from "classnames/bind";
import styles from "./RightContact.module.scss";
import UserAvatar from "components/UserAvatar/UserAvatar";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineUserAdd, IoIosSearch, PiUserList } from "../../components/icons/icons";

const cx = classNames.bind(styles);

function RightContact() {
  const selectedTab = useSelector(
    (state: RootState) => state.contactTab.selectedTab
  );
  return (
    <div className={cx("right-contact-container")}>
      <div className={cx("header")}>
        {selectedTab === "friend-list" && (
          <div className={cx("contact-item")}>
            <IconWrapper icon={PiUserList} color="#000" />
            <p className={cx("title")}>Danh sách bạn bè</p>
          </div>
        )}
        {selectedTab === "friend-request" && (
          <div className={cx("contact-item")}>
            <IconWrapper icon={AiOutlineUserAdd} color="#000" />
            <p className={cx("title")}>Lời mời kết bạn</p>
          </div>
        )}
      </div>
      
      <div className={cx("content")}>
        {/* danh sách bạn bè */}
        {selectedTab === "friend-list" && (
          <div className={cx("friend-list-container")}>
            <h4>Bạn bè (20)</h4>

            <div className={cx("friend-list")}>
              <div className={cx("friend-search")}>
                <IconWrapper icon={IoIosSearch} color="#000" />
                <input
                  type="text"
                  placeholder="Tìm kiếm bạn bè"
                  className={cx("search-input")}
                />
              </div>
              <div className={cx("friend-item")}>
                <div className={cx("info")}>
                  <UserAvatar imgUrl="https://via.placeholder.com/50" />
                  <p className={cx("name")}>Thúy Kiều</p>
                </div>
                <div className={cx("function-btn")}>
                  <span>⋯</span>
                </div>
              </div>
              <div className={cx("friend-item")}>
                <div className={cx("info")}>
                  <UserAvatar imgUrl="https://via.placeholder.com/50" />
                  <p className={cx("name")}>Thúy Kiều</p>
                </div>
                <div className={cx("function-btn")}>
                  <span>⋯</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* lời mời kết bạn */}
        {selectedTab === "friend-request" && (
          <div className={cx("friend-request-container")}>
            <h4>Lời mời đã nhận (1)</h4>

            <div className={cx("friend-request-list")}>
              <div className={cx("friend-request-item")}>
                <div className={cx("header-item")}>
                  <UserAvatar imgUrl="https://via.placeholder.com/50" />
                  <div className={cx("info")}>
                    <p className={cx("name")}>Thầy Vương Dạy Lái Xe</p>
                    <p className={cx("time")}>21/02 - Từ cửa sổ trò chuyện</p>
                  </div>
                  <div className={cx("icon")}></div>
                </div>

                <div className={cx("message")}>
                  <p>Xin chào! Kết bạn với mình nhé!</p>
                </div>

                <div className={cx("actions")}>
                  <button className={cx("decline-button")}>Từ chối</button>
                  <button className={cx("accept-button")}>Đồng ý</button>
                </div>
              </div>
              <div className={cx("friend-request-item")}>
                <div className={cx("header-item")}>
                  <UserAvatar imgUrl="https://via.placeholder.com/50" />
                  <div className={cx("info")}>
                    <p className={cx("name")}>Thầy Vương Dạy Lái Xe</p>
                    <p className={cx("time")}>21/02 - Từ cửa sổ trò chuyện</p>
                  </div>
                  <div className={cx("icon")}></div>
                </div>

                <div className={cx("message")}>
                  <p>Xin chào! Kết bạn với mình nhé!</p>
                </div>

                <div className={cx("actions")}>
                  <button className={cx("decline-button")}>Từ chối</button>
                  <button className={cx("accept-button")}>Đồng ý</button>
                </div>
              </div>
              <div className={cx("friend-request-item")}>
                <div className={cx("header-item")}>
                  <UserAvatar imgUrl="https://via.placeholder.com/50" />
                  <div className={cx("info")}>
                    <p className={cx("name")}>Thầy Vương Dạy Lái Xe</p>
                    <p className={cx("time")}>21/02 - Từ cửa sổ trò chuyện</p>
                  </div>
                  <div className={cx("icon")}></div>
                </div>

                <div className={cx("message")}>
                  <p>Xin chào! Kết bạn với mình nhé!</p>
                </div>

                <div className={cx("actions")}>
                  <button className={cx("decline-button")}>Từ chối</button>
                  <button className={cx("accept-button")}>Đồng ý</button>
                </div>
              </div>
              <div className={cx("friend-request-item")}>
                <div className={cx("header-item")}>
                  <UserAvatar imgUrl="https://via.placeholder.com/50" />
                  <div className={cx("info")}>
                    <p className={cx("name")}>Thầy Vương Dạy Lái Xe</p>
                    <p className={cx("time")}>21/02 - Từ cửa sổ trò chuyện</p>
                  </div>
                  <div className={cx("icon")}></div>
                </div>

                <div className={cx("message")}>
                  <p>Xin chào! Kết bạn với mình nhé!</p>
                </div>

                <div className={cx("actions")}>
                  <button className={cx("decline-button")}>Từ chối</button>
                  <button className={cx("accept-button")}>Đồng ý</button>
                </div>
              </div>
            </div>

            <h4>Lời mời đã gửi</h4>

            <div className={cx("friend-request-item")}>
              <div className={cx("header-item")}>
                <UserAvatar imgUrl="https://via.placeholder.com/50" />
                <div className={cx("info")}>
                  <p className={cx("name")}>Thầy Vương Dạy Lái Xe</p>
                  <p className={cx("time")}>Bạn đã gửi lời mời</p>
                </div>
              </div>

              <div className={cx("actions")}>
                <button className={cx("decline-button")}>
                  Thu hồi lời mời
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RightContact;
