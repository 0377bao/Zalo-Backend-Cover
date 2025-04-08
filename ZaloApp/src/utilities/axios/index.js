import axios from "axios";

// Tạo instance Axios với cấu hình mặc định
const axiosConfig = (accessToken = "") => {
  return axios.create({
    baseURL: "http://172.28.53.248:3000",
    timeout: 5000,
    headers: {
      token: `Bearer ${accessToken}`,
    },
  });
};

export default axiosConfig;
