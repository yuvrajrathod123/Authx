import axios from "axios";

const API = "https://turbo-xylophone-v9r576gwxpwfxwgx-5000.app.github.dev"; // update when deployed

const axiosInstance = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" }
});

// Response interceptor to auto-refresh token
axiosInstance.interceptors.response.use(
  res => res,
  async (err) => {
    const originalRequest = err.config;
    if (err.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const res = await axios.post(`${API}/refresh`, { refreshToken });
          localStorage.setItem("accessToken", res.data.accessToken);
          originalRequest.headers["Authorization"] = `Bearer ${res.data.accessToken}`;
          return axiosInstance(originalRequest);
        } catch {
          localStorage.clear();
          window.location.reload();
        }
      }
    }
    return Promise.reject(err);
  }
);

export default axiosInstance;
