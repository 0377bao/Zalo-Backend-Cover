import classNames from "classnames/bind";
import styles from "./CreateGroup.module.scss";
import IconWrapper from "components/icons/IconWrapper";
import { AiOutlineClose, IoSearchOutline, TiDelete } from "../icons/icons";
import UserAvatar from "components/UserAvatar/UserAvatar";
import { useEffect, useState } from "react";
import { ChatItem, Member, UserProp } from "data/data";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "app/store";
import axiosInstance from "config/api";
import { socketNotification } from "config/socketNotification";
import { setMessages } from "features/cartMessage/cartMessageSlice";
import { m, r } from "react-router/dist/development/fog-of-war-DLtn2OLr";
import PopupNotification from "components/Popup/PopupNotification";

const cx = classNames.bind(styles);

type CreateGroupProps = {
  onClose: () => void;
  chat?: ChatItem;
};

const CreateGroup = ({ onClose, chat }: CreateGroupProps) => {
  const user = useSelector((state: RootState) => state.user);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [allFriends, setAllFriends] = useState<UserProp[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<UserProp[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filteredFriends, setFilteredFriends] = useState<UserProp[]>([]);
  const [nameChat, setNameChat] = useState<string>("");
  const [avatarChat, setAvatarChat] = useState<File | null>();
  const currentUser = useSelector((state: RootState) => state.user) as UserProp;
  const [addMember, setAddMember] = useState<Member[]>([]);
  const token = localStorage.getItem("accessToken") || null;
  // popup thông báo
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState<
    "success" | "error" | "info" | "confirm"
  >("info");

  // gọi api lấy danh sách bạn bè
  useEffect(() => {
    const fetchFriends = async () => {
      if (!user?.userID) return;

      try {
        const response = await axiosInstance.get(
          `/user-service/api/friend/getFriends/${user.userID}`
        );
        console.log("Danh sách bạn bè:", response.data);

        setAllFriends(response.data.friends);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách bạn bè:", error);
      }
    };

    fetchFriends();
  }, []);
  useEffect(() => {
    if (chat && allFriends.length > 0) {
      const oldMenBer: UserProp[] = [];
      chat.member.forEach((member) => {
        if (member.userID !== user?.userID) {
          const newMenBer: UserProp = {
            userID: member.userID,
            name: member.name,
            avatar: member.avatar + "",
            phone: member.phone,
            dob: "",
          };
          console.log("newMenBer", newMenBer);

          allFriends.forEach((friend) => {
            console.log("friend", friend.userID);
            console.log("newMenBer", newMenBer.userID);
            if (friend.userID === newMenBer.userID) {
              console.log("friend", friend);
              oldMenBer.push(friend);
              console.log("oldMenBer", oldMenBer);
            }
          });
          setSelectedFriends(oldMenBer);
        }
      });
    }
  }, [allFriends]);

  // xử lý chọn bạn bè
  const handleSelectFriend = (friend: UserProp) => {
    const alreadySelected = selectedFriends.find(
      (f) => f.userID === friend.userID
    );
    if (!alreadySelected) {
      setSelectedFriends([...selectedFriends, friend]);
      if (chat) {
        setAddMember([...addMember, friend]);
      }
    }
  };

  // xử lý tạo nhóm
  const handleCreateGroup = async () => {
    console.log(1);
    // lấy mảng số điện thoại thành viên và số điện thoại người tạo nhóm
    const member = [
      user?.phone,
      ...selectedFriends.map((friend) => friend.phone),
    ];
    if (member.length < 3) {
      setPopupMessage("Vui lòng chọn ít nhất 2 thành viên");
      setPopupType("error");
      setIsPopupOpen(true);
      return;
    }
    const phoneLeader = user?.phone;

    // tạo nhóm
    let avatar;
    if (avatarChat) {
      const formData = new FormData();
      formData.append("file", avatarChat);
      console.log(formData.get("file"));

      try {
        const response = await axiosInstance.post(
          `/storage-service/api/file/post-file`, // thay bằng endpoint thật
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        avatar = response.data.fileUrl; // tùy theo backend trả gì
      } catch (error) {
        console.error("Lỗi khi tải lên ảnh:", error);
        return;
      }
    } else {
      avatar = "";
    }
    try {
      socketNotification.emit("create group", {
        member,
        phoneLeader,
        nameChat,
        avatar,
      });

      socketNotification.on("create group fail", (errorData) => {
        console.error("Tạo nhóm thất bại:", errorData);
        setPopupMessage("Tạo nhóm thất bại");
        setPopupType("error");
        setIsPopupOpen(true);
      });

      onClose();
    } catch (error) {
      console.error("Lỗi khi tạo nhóm:", error);
    }
  };

  // lọc danh sách bạn bè theo tên hoặc số điện thoại
  const handleSearch = (searchTerm: string) => {
    const filteredFriends = allFriends.filter((friend) => {
      return (
        friend.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        friend.phone?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
    setFilteredFriends(filteredFriends);
  };
  // thêm thành viên vào nhóm
  const handleAddMember = async () => {
    if (!chat) return;
    const member = [
      user?.phone,
      ...selectedFriends.map((friend) => friend.phone),
    ];
    try {
      console.log("member", addMember);
      console.log("chatID", chat.chatID);
      console.log("userID", currentUser.userID);
      console.log("token", token);
      console.log("phoneSender", currentUser.phone);
      addMember.forEach((addm) => {
        socketNotification.emit("add member to group chat", {
          chatID: chat.chatID,
          phoneMemberAdd: addm.phone,
          userID: currentUser.userID,
          token: token,
          phoneSender: currentUser.phone,
        });

        socketNotification.on("add member fail", (errorData) => {
          console.error("Thêm thành viên thất bại:", errorData);
          setPopupMessage("Thêm thành viên thất bại");
          setPopupType("error");
          setIsPopupOpen(true);
        });
        onClose();
      });
    } catch (error) {
      console.error("Lỗi khi tạo nhóm:", error);
    }
  };

  return (
    <div className={cx("create-group")}>
      <div className={cx("modal-content")} onClick={(e) => e.stopPropagation()}>
        <div className={cx("modal-header")}>
          {chat ? <h3>Thêm thành viên nhóm</h3> : <h3>Tạo nhóm mới</h3>}
          <button onClick={onClose} className={cx("icon-btn")}>
            <IconWrapper icon={AiOutlineClose} size={20} color="#000" />
          </button>
        </div>
        <div className={cx("modal-body")}>
          <div className={cx("group-header")}>
            {!chat ? (
              <div className={cx("group-info")}>
                <div className={cx("group-avatar")}>
                  <label htmlFor="avatar-upload">
                    <UserAvatar imgUrl={avatarUrl} />
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file) {
                          const url = URL.createObjectURL(file);
                          setAvatarUrl(url);
                          setAvatarChat(file);
                        }
                      }
                    }}
                  />
                </div>
                <input
                  type="text"
                  className={cx("namegroup-input")}
                  placeholder="Nhập tên nhóm..."
                  value={nameChat}
                  onChange={(e) => {
                    setNameChat(e.target.value);
                  }}
                />
              </div>
            ) : (
              <></>
            )}
            <div className={cx("search-friend")}>
              <IconWrapper icon={IoSearchOutline} size={18} color="#5a6981" />
              <input
                type="search"
                className="search-input"
                placeholder="Nhập tên, số điện thoại..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  handleSearch(e.target.value);
                }}
              />
            </div>
          </div>
          <div className={cx("select-member")}>
            <div className={cx("friend-list")}>
              {(searchTerm ? filteredFriends : allFriends).map(
                (friend, index) => (
                  <div className={cx("friend-item")} key={index}>
                    <input
                      type="radio"
                      checked={selectedFriends.some(
                        (f) => f.userID === friend.userID
                      )}
                      onChange={() => handleSelectFriend(friend)}
                    />
                    <UserAvatar imgUrl={friend.avatar} size={40} />
                    <span className={cx("member-name")}>{friend.name}</span>
                  </div>
                )
              )}
            </div>

            {selectedFriends.length > 0 && (
              <div className={cx("select-friend-list")}>
                <h3>Đã chọn</h3>

                {selectedFriends.map((friend, index) => (
                  <div className={cx("select-friend-item")} key={index}>
                    <div className={cx("select-friend-item-content")}>
                      <UserAvatar imgUrl={friend.avatar} size={20} />
                      <span
                        className={cx("member-name")}
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: "100px",
                        }}
                      >
                        {friend.name}
                      </span>
                    </div>
                    <button
                      disabled={chat?.member.some(
                        (f) => f.userID === friend.userID
                      )}
                      onClick={() =>
                        setSelectedFriends((prev) =>
                          prev.filter((f) => f.userID !== friend.userID)
                        )
                      }
                    >
                      <IconWrapper icon={TiDelete} color="#0045ad" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className={cx("modal-footer")}>
          <button className={cx("cancel-btn")} onClick={onClose}>
            Hủy
          </button>
          <button
            className={cx("create-btn")}
            onClick={chat ? handleAddMember : handleCreateGroup}
          >
            {chat ? "Thêm thành viên" : "Tạo nhóm"}
          </button>
        </div>
      </div>

      {/* Hiển thị thông báo popup */}
      <PopupNotification
        message={popupMessage}
        type={popupType}
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
    </div>
  );
};

export default CreateGroup;
