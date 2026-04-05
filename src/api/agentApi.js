import api from "./client";
import { ENDPOINTS } from "../api/endpoints";

export const agentApi = {
  getProfile: () => api.get(ENDPOINTS.PROFILE.GET_PROFILE),

  getDashboard: () => api.get(ENDPOINTS.DASHBOARD.AGENT_DASHBOARD),

  /* ---------------- ONLINE / OFFLINE ---------------- */

  toggleOnlineStatus: (data) => api.put(ENDPOINTS.AGENT.TOGGLE_ONLINE, data),
};
