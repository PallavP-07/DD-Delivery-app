import axios from "axios";
import { router } from "expo-router";
import { ENV } from "../constants/env";
import { useAuthStore } from "../store/authStore";

const api = axios.create({
  // baseURL: ENV.API_BASE_URL,
  baseURL: "https://dd-backend.webiknows.cloud",
  timeout: 10000,
});

let isHandling401 = false;

api.interceptors.request.use(
  async (config) => {
    const token = useAuthStore.getState().token;

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const status = error?.response?.status;
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong";

    const isUnauthorized = status === 401;
    const hasToken = !!useAuthStore.getState().token;

    if (isUnauthorized && hasToken) {
      console.log("🚨 Session expired / logged in elsewhere");

      if (!isHandling401) {
        isHandling401 = true;

        try {
          const { logout } = useAuthStore.getState();
          await logout();
        } catch (logoutError) {
          console.log("Logout error:", logoutError);
        } finally {
          router.replace("/(auth)/login");
          setTimeout(() => {
            isHandling401 = false;
          }, 300);
        }
      }

      return Promise.reject(new Error("Session expired"));
    }

    return Promise.reject(error instanceof Error ? error : new Error(message));
  },
);

export default api;
