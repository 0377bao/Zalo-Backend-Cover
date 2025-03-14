import axios from "axios";

// Tạo instance Axios với cấu hình mặc định
const axiosConfig = (baseURL, token) => {
  return axios.create({
    baseURL: baseURL,
    timeout: 5000,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export default axiosConfig;
