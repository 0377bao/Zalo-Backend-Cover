import axios from "axios";
import { Alert } from "react-native";

const getInfoUser = async (userId, dispatch, getUser) => {
  // lấy user từ db
  try {
    const userInfo = await axiosConfig().get(
      `/user-service/api/user/getDetailUser/${userId}`
    );
    // dùng redux lưu thông tin user
    if ((userInfo.data.status = "OK")) dispatch(getUser(userInfo.data.data));
  } catch (err) {
    Alert.alert("Thông báo", err.response.data.message);
  }
};

// Tạo instance Axios với cấu hình mặc định
const axiosConfig = (accessToken = "") => {
  return axios.create({
    baseURL: "http://192.168.0.101:3000",
    timeout: 5000,
    headers: {
      token: `Bearer ${accessToken}`,
    },
  });
};

export { getInfoUser };
export default axiosConfig;
