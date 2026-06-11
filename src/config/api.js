import { ENV } from "../constants/env";
import { getToken } from "../utils/storage";
import axios from "axios";

const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  // attach auth token
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      // logout user / refresh token
    }
    return Promise.reject(error);
  },
);

export default api;
