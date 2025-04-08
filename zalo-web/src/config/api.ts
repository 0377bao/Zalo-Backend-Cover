// src/api.ts
import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

type CustomConfig = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
  _retry?: boolean;
};

// 👉 Tạo instance chính
const api: AxiosInstance = axios.create({
  baseURL: 'http://localhost:4000', // thay đổi tùy dự án
  withCredentials: true, // để gửi cookie nếu dùng HttpOnly refresh token
});

// 👉 Request interceptor: gắn accessToken nếu không skipAuth
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  const customConfig = config as CustomConfig;

  if (!customConfig.skipAuth && token) {
    customConfig.headers.set('Authorization', `Bearer ${token}`);
  }

  return customConfig;
});

let isRefreshing = false;
let failedQueue: {
  resolve: (value: AxiosResponse) => void;
  reject: (reason?: any) => void;
}[] = [];

const processQueue = (error: any, token: string | null, originalRequest: CustomConfig) => {
  failedQueue.forEach(async ({ resolve, reject }) => {
    if (token) {
      // resolve lại từng request trong queue bằng cách gọi lại nó sau khi token được cập nhật
      resolve(
        await api({
          ...originalRequest,
          headers: {
            ...originalRequest.headers,
            Authorization: `Bearer ${token}`,
          },
        })
      );
    } else {
      reject(error);
    }
  });
  failedQueue = [];
};

// 👉 Response interceptor: tự động refresh khi 401
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomConfig;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.skipAuth
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (res: AxiosResponse) => resolve(res),
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const res = await api.post(
          '/auth/refresh',
          {},
          {
            headers: {},
            // cần ép kiểu để cho phép skipAuth
          } as AxiosRequestConfig & { skipAuth?: boolean }
        );

        const newAccessToken = (res.data as { accessToken: string }).accessToken;
        localStorage.setItem('accessToken', newAccessToken);

        processQueue(null, newAccessToken, originalRequest);

        originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`);

        return await api(originalRequest);
      } catch (err) {
        processQueue(err, null, originalRequest);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
