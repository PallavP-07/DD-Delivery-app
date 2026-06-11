import api from "./client";
import { ENDPOINTS } from "../api/endpoints";

export const notificationApi = {
  /* ---------------- SAVE / UPDATE FCM TOKEN ---------------- */
  updateFcmToken: (data) =>
    api.put(ENDPOINTS.NOTIFICATIONS.UPDATE_FCM_TOKEN, data),

  /* ---------------- DELETE FCM TOKEN (LOGOUT) ---------------- */
  deleteFcmToken: () => api.delete(ENDPOINTS.NOTIFICATIONS.DELETE_FCM_TOKEN),
};
