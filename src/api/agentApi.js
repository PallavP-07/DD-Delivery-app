import api from "./client";
import { ENDPOINTS } from "../api/endpoints";

export const agentApi = {
  getProfile: () => api.get(ENDPOINTS.PROFILE.GET_PROFILE),

  getDashboard: () => api.get(ENDPOINTS.DASHBOARD.AGENT_DASHBOARD),

  /* ---------------- ONLINE / OFFLINE ---------------- */

  toggleOnlineStatus: (data) => api.put(ENDPOINTS.AGENT.TOGGLE_ONLINE, data),
  updateCurrentLocation: (data) =>
    api.patch(ENDPOINTS.AGENT.UPDATE_CURRENT_LOCATION, data),
  addInsurance: (data) => api.post(ENDPOINTS.PROFILE.ADD_INSURANCE, data),

  getActiveOrders: () => api.get(ENDPOINTS.ORDERS.ACTIVE),

  orderDecision: (data) => api.post(ENDPOINTS.ORDERS.DECISION, data),

  pickupOrder: (data) => api.post(ENDPOINTS.ORDERS.PICKUP, data),

  completeOrder: (data) =>
    api.post(ENDPOINTS.ORDERS.DELIVERED, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  addOrderFeedback: (data) => api.post(ENDPOINTS.ORDERS.ORDER_FEEDBACK, data),
  addSosRequest: (data) => api.post(ENDPOINTS.SOS.RAISE_REQUEST, data),
};

export const getAppVersion = async () => {
  return await api.get(ENDPOINTS.GET_APP_VERSION);
};

export const getNotificationStatus = async () => {
  return await api.get(ENDPOINTS.GET_NOTIFICATION_STATUS);
};

export const updateNotificationStatus = async (data) => {
  console.log("updateNotificationStatus data", data);
  return await api.patch(ENDPOINTS.UPDATE_NOTIFICATION_STATUS, data);
};
