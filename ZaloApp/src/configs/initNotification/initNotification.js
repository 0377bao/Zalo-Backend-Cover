// khi mỞ ứng dụng thì xem có thông báo kết bạn hay không

import axiosConfig from "../../utilities/axios";
import {
  initialValue,
  addFriendAccepted,
} from "../../redux/slice/NotifyAddFriendReducer";

// lời mời kết bạn
const getAllRequestAddFriend = async (userId, dispatch) => {
  try {
    const res = await axiosConfig().get(
      `/user-service/api/friend/getAllRequest/${userId}`
    );
    if (res.data.status == "OK") {
      dispatch(initialValue(res.data.listRequest.length));
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};

export const initNotification = async (user, dispatch) => {
  await getAllRequestAddFriend(user.userID, dispatch);
};
