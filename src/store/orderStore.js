import { create } from "zustand";
import { agentApi } from "../api/agentApi";
import { formatOrder } from "../utils/formatNewOrder";
import { startOrderAlert, stopOrderAlert } from "../service/orderSound";

/* ================= FORMATTER ================= */

export const useDeliveryStore = create((set, get) => ({
  /* ================= STATE ================= */

  orders: [],
  loading: false,
  error: null,
  sheetOpen: false,
  isIncomingOrder: false,

  /* ================= SOCKET ================= */

  // upsertOrder: (order) =>
  //   set((state) => {
  //     const index = state.orders.findIndex((o) => o.orderId === order.orderId);

  //     if (index >= 0) {
  //       const updated = [...state.orders];
  //       updated[index] = { ...updated[index], ...order };
  //       return { orders: updated };
  //     }

  //     return { orders: [order, ...state.orders] };
  //   }),

  upsertOrder: (order) =>
    set((state) => {
      const exists = state.orders.find((o) => o.orderId === order.orderId);

      // 👉 NEW ORDER
      if (!exists) {
        startOrderAlert(); // 🔊 start sound

        return {
          orders: [order, ...state.orders],
          isIncomingOrder: true, // 🎬 show modal
        };
      }

      // 👉 UPDATE EXISTING
      return {
        orders: state.orders.map((o) =>
          o.orderId === order.orderId ? { ...o, ...order } : o,
        ),
      };
    }),

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.orderId === orderId ? { ...o, status } : o,
      ),
    })),

  /* ================= ORDER DECISION ================= */

  acceptOrder: async ({ orderId, branchId, latitude, longitude }) => {
    const res = await get().handleRequest(() =>
      agentApi.orderDecision({
        order_id: Number(orderId),
        branch_id: branchId,
        action: "accept",
        latitude,
        longitude,
      }),
    );
    await stopOrderAlert(); // 🔇 stop sound
    get().clearIncomingOrder(); // ❌ close modal
    await get().fetchActiveOrders();

    return res;
  },

  rejectOrder: async ({ orderId, branchId, latitude, longitude }) => {
    const res = await get().handleRequest(() =>
      agentApi.orderDecision({
        order_id: Number(orderId),
        branch_id: branchId,
        action: "reject",
        latitude,
        longitude,
      }),
    );

    // 🔥 remove from UI immediately
    get().removeOrder(orderId);
    await stopOrderAlert(); // 🔇 stop sound
    get().clearIncomingOrder(); // ❌ close modal
    return res;
  },

  removeOrder: (orderId) =>
    set((state) => ({
      orders: state.orders.filter((o) => o.orderId !== orderId),
    })),

  setOrders: (orders) => set({ orders }),

  /* ================= UI ================= */

  openSheet: () => set({ sheetOpen: true }),
  closeSheet: () => set({ sheetOpen: false }),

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

  /* ================= FETCH ACTIVE ================= */

  fetchActiveOrders: async () => {
    const res = await get().handleRequest(() => agentApi.getActiveOrders());
    const data = res?.data || [];
    const formatted = data.map(formatOrder);
    set({ orders: formatted });

    return formatted;
  },

  /* ================= ORDER ACTIONS ================= */

  pickupOrder: async (payload) => {
    const res = await get().handleRequest(() => agentApi.pickupOrder(payload));

    await get().fetchActiveOrders(); // 🔥 sync
    return res;
  },

  completeOrder: async (payload) => {
    const res = await get().handleRequest(() =>
      agentApi.completeOrder(payload),
    );

    await get().fetchActiveOrders(); // 🔥 sync
    return res;
  },

  setIncomingOrder: () => set({ isIncomingOrder: true }),
  clearIncomingOrder: () => set({ isIncomingOrder: false }),
}));
