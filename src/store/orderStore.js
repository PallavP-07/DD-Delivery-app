import { create } from "zustand";
import { startOrderAlert, stopOrderAlert } from "../service/orderSound";
import { agentApi } from "../api/agentApi";
import { formatOrder } from "../utils/formatNewOrder";

export const useDeliveryStore = create((set, get) => ({
  /* ================= STATE ================= */

  pendingOrders: [],
  activeOrders: [],

  loading: false,
  error: null,
  sheetOpen: false,
  isIncomingOrder: false,

  /* ================= SOCKET ================= */

  upsertPendingOrder: (order) =>
    set((state) => {
      const formatted = order.orderId ? order : formatOrder(order);

      const exists = state.pendingOrders.find(
        (o) => o.orderId === formatted.orderId
      );

      if (!exists) {
        startOrderAlert();

        return {
          pendingOrders: [formatted, ...state.pendingOrders],
          isIncomingOrder: true,
        };
      }

      return {
        pendingOrders: state.pendingOrders.map((o) =>
          o.orderId === formatted.orderId ? formatted : o
        ),
      };
    }),

  /* ================= REMOVE ================= */

  removePendingOrder: (orderId) =>
    set((state) => ({
      pendingOrders: state.pendingOrders.filter(
        (o) => String(o.orderId) !== String(orderId)
      ),
    })),

  /* ================= ORDER DECISION ================= */

  acceptOrder: async (payload) => {
    console.log(payload)
    const res = await get().handleRequest(() =>
      agentApi.orderDecision(payload),
    );
console.log(res)
    // 🔥 remove from pending immediately
    get().removePendingOrder(payload.orderId);

    await stopOrderAlert();
    get().clearIncomingOrder();

    // 🔥 fetch active separately
    await get().fetchActiveOrders();

    return res;
  },

  rejectOrder: async (payload) => {
    const res = await get().handleRequest(() =>
      agentApi.orderDecision(payload),
    );
    await stopOrderAlert();
    get().removePendingOrder(orderId);
    get().clearIncomingOrder();
    return res;
  },

  /* ================= ACTIVE ORDERS ================= */

  fetchActiveOrders: async () => {
    const res = await agentApi.getActiveOrders();
    console.log(res.data,"new data without filter")
    const data = res?.data || [];
    const formatted = data.map(formatOrder);
    set({ activeOrders: formatted });
    return formatted;
  },

  /* ================= ACTIONS ================= */

  pickupOrder: async (payload) => {
    const res = await get().handleRequest(() =>
      agentApi.pickupOrder(payload)
    );

    await get().fetchActiveOrders();
    return res;
  },

  completeOrder: async (payload) => {
    try{
  const res = await  agentApi.completeOrder(payload)
    console.log(res)
    }catch(e){
console.log(e)
    }
  

    // await get().fetchActiveOrders();
    // return res;
  },

  /* ================= UI ================= */

  openSheet: () => set({ sheetOpen: true }),
  closeSheet: () => set({ sheetOpen: false }),

  setIncomingOrder: () => set({ isIncomingOrder: true }),
  clearIncomingOrder: () => set({ isIncomingOrder: false }),

  /* ================= API HANDLER ================= */

  handleRequest: async (apiCall) => {
    try {
      set({ loading: true, error: null });

      const res = await apiCall();

      set({ loading: false });
      return res;
    } catch (error) {
      set({
        loading: false,
        error: error?.response?.data?.message || "Something went wrong",
      });

      throw error;
    }
  },
}));