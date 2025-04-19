// khi mỞ ứng dụng thì xem có thông báo kết bạn hay không

import axiosConfig from "../../utilities/axios";
import {
  initialValue,
  addFriendAccepted,
} from "../../redux/slice/NotifyAddFriendReducer";
import {
  getListReceive,
  getListRequest,
} from "../../redux/slice/FriendReducer";

// lời mời kết bạn
export const getAllRequestAddFriend = async (userId, dispatch) => {
  try {
    const [res, res_send] = await Promise.all([
      axiosConfig().get(`/user-service/api/friend/getAllRequest/${userId}`),
      axiosConfig().get(`user-service/api/friend/getAllRequestSent/${userId}`),
    ]);
    if (res.data.status == "OK") {
      dispatch(getListReceive(res.data.listRequest));
      dispatch(initialValue(res.data.listRequest.length));
    }
    if (res_send.data.status == "OK") {
      dispatch(getListRequest(res_send.data.listRequest));
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};

export const initNotification = async (user, dispatch) => {
  await getAllRequestAddFriend(user.userID, dispatch);
};
