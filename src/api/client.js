import axios from "axios";
import { getToken } from "../utils/storage";
import { useAuthStore } from "../store/authStore";
import { ENV } from "../constants/env";
import { router } from "expo-router";
const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
 const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// api.interceptors.response.use(
//   (res) => res.data,
//   async (err) => {
//     if (err?.response?.status === 401) {
//       await storage.removeToken();
//       useAuthStore.getState().logout();
//     }

//     return Promise.reject(err?.response?.data || err.message);
//   },
// );

api.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    if (err?.response?.status === 401) {
      console.log("🚨 Session expired / logged in elsewhere");

      const { logout } = useAuthStore.getState();

      await logout(); // ✅ this already removes token + resets state

      router.replace("/(auth)"); // ✅ send user to login

      return Promise.reject("Session expired");
    }

    return Promise.reject(err?.response?.data || err.message);
  },
);

export default api;
