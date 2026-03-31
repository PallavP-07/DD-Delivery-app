import { api } from "./apiHandler";
import { ENDPOINTS } from "./endpoints";

export const fetchOrders = async () => {
  const res = await api.get(ENDPOINTS.ORDERS);

  if (!res.success) throw new Error(res.message);

  return res.data;
};

export const acceptOrder = async (id) => {
  const res = await api.post(ENDPOINTS.ACCEPT_ORDER(id));

  if (!res.success) throw new Error(res.message);

  return res.data;
};