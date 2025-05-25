import axios from "axios";
import { Alert } from "react-native";
import { HTTP_GATEWAY } from "@env";

const getInfoUser = async (userId, dispatch, getUser, phone) => {
  // lấy user từ db
  try {
    const userInfo = await axiosConfig().get(
      `/user-service/api/user/getDetailUser/${userId}`
    );
    // dùng redux lưu thông tin user
    if ((userInfo.data.status = "OK"))
      dispatch(getUser({ ...userInfo.data.data, phone: phone }));
  } catch (err) {
    Alert.alert("Thông báo", err.response.data.message);
  }
};

const getListChatUserByPhone = async (phone) => {
  try {
    const userJson = await AsyncStorage.getItem("userCurrent");
    const user = JSON.parse(userJson);

    const res = await axiosConfig(user.accessToken).get(
      `/chat-service/api/chat/get-group-chat/${phone}`
    );
    if (res.data.status == "OK") return res.data.listChat;
  } catch (err) {
    console.log("Lỗi fetch group chat", err);
  }
  return -1;
};

export const BASE_URL = `${HTTP_GATEWAY}`;
// Tạo instance Axios với cấu hình mặc định
const axiosConfig = (accessToken = "") => {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
      token: `Bearer ${accessToken}`,
    },
  });
};

export { getInfoUser, getListChatUserByPhone };
export default axiosConfig;
