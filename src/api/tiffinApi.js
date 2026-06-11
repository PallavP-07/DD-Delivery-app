import api from "./client";
import { ENDPOINTS } from "./endpoints";

export const tiffinApi = {
  getAssignedOrders: (params) =>
    api.get(ENDPOINTS.TIFFIN_ORDERS.TIFFIN_ASSIGNED, {
      params,
    }),

  pickupOrder: (data) => api.post(ENDPOINTS.TIFFIN_ORDERS.TIFFIN_PICKUP, data),

  deliverOrder: (data) =>
    api.post(ENDPOINTS.TIFFIN_ORDERS.TIFFIN_DELIVERED, data),
};
