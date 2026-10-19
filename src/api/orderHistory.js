import api from "./client";
import { ENDPOINTS } from "../api/endpoints";

export const historyApi = {
  getWalletHistory: () => api.get(ENDPOINTS.WALLET.AGENT_WALLET),

  getOrderHistory: (params) =>
    console.log("params", params) ||
    api.get(ENDPOINTS.HISTORY.ORDER_HISTORY, { params }),

  getCodOrderHistory: (params) =>
    api.get(ENDPOINTS.HISTORY.COD_ORDER_HISTORY, { params }),

  getTipOrderHistory: (params) =>
    api.get(ENDPOINTS.HISTORY.TIP_ORDER_HISTORY, { params }),
};
