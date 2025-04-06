import axios from "axios";

// Tạo instance Axios với cấu hình mặc định
const axiosConfig = (token = "") => {
  return axios.create({
    baseURL: "http://192.168.0.105:3000",
    timeout: 5000,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export default axiosConfig;
