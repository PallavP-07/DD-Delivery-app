import axios from "axios";
import { storage } from "@/utils/storage";
import { useAuthStore } from "../store/authStore";
import { ENV } from "../constants/env";
const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    if (err?.response?.status === 401) {
      await storage.removeToken();
      useAuthStore.getState().logout();
    }

    return Promise.reject(err?.response?.data || err.message);
  },
);

export default api;
