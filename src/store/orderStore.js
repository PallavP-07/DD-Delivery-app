import { create } from "zustand";
import { startOrderAlert, stopOrderAlert } from "../service/orderSound";
import { agentApi } from "../api/agentApi";
import { formatOrder } from "../utils/formatNewOrder";
import { Vibration } from "react-native";
import { getDeliverySocket } from "../service/socket";
export const useDeliveryStore = create((set, get) => ({
  /* ================= STATE ================= */

  pendingOrders: [],
  activeOrders: [],
  feedbackLoading: false,
  feedbackError: null,
  loading: false,
  error: null,
  sheetOpen: false,
  isIncomingOrder: false,

  /* ================= SOCKET ================= */

  upsertPendingOrder: (order) =>
    set((state) => {
      const formatted = order.orderId ? order : formatOrder(order);
      const alreadyActive = state.activeOrders.find(
        (o) => o.orderId === formatted.orderId,
      );

      if (alreadyActive) return state;
      const exists = state.pendingOrders.find(
        (o) => o.orderId === formatted.orderId,
      );

      if (!exists) {
        startOrderAlert();
        Vibration.vibrate(300);
        return {
          pendingOrders: [formatted, ...state.pendingOrders],
          isIncomingOrder: true,
        };
      }

      return {
        pendingOrders: state.pendingOrders.map((o) =>
          o.orderId === formatted.orderId ? formatted : o,
        ),
      };
    }),

  /* ================= REMOVE ================= */

  removePendingOrder: (orderId) =>
    set((state) => {
      const updated = state.pendingOrders.filter((o) => o.orderId !== orderId);

      if (updated.length === 0) {
        stopOrderAlert(); // 🔥 only stop when empty
      }

      return { pendingOrders: updated };
    }),

  /* ================= ORDER DECISION ================= */

  acceptOrder: async (payload) => {
    const res = await get().handleRequest(() =>
      agentApi.orderDecision(payload),
    );

    const orderId = payload?.order_id || payload?.orderId;

    if (res?.success) {
      const socket = getDeliverySocket();

      socket?.emit("joinOrder", {
        orderId,
      });

      console.log("📦 Rider joined room:", orderId);
    }

    const order = get().pendingOrders.find((o) => o.orderId === orderId);

    get().removePendingOrder(orderId);

    if (order) {
      set((state) => ({
        activeOrders: [order, ...state.activeOrders],
      }));
    }

    await stopOrderAlert();
    await get().fetchActiveOrders();
    get().clearIncomingOrder();

    return res;
  },

  rejectOrder: async (payload) => {
    const res = await get().handleRequest(() =>
      agentApi.orderDecision(payload),
    );

    get().removePendingOrder(payload.order_id);

    await stopOrderAlert();
    await get().fetchActiveOrders();
    get().clearIncomingOrder();

    return res;
  },

  /* ================= ACTIVE ORDERS ================= */

  fetchActiveOrders: async () => {
    const res = await agentApi.getActiveOrders();
    const data = res?.data || [];
    const formatted = data.map(formatOrder);
    set({ activeOrders: formatted });
    return formatted;
  },

  /* ================= ACTIONS ================= */

  pickupOrder: async (payload) => {
    const res = await get().handleRequest(() => agentApi.pickupOrder(payload));

    await get().fetchActiveOrders();
    return res;
  },

  completeOrder: async (payload) => {
    console.log("delivery order payload", payload);
    const res = await agentApi.completeOrder(payload);
    // console.log(res);
    set((state) => ({
      activeOrders: state.activeOrders.filter(
        (o) => o.orderId !== payload.orderId,
      ),
    }));
    await get().fetchActiveOrders();
    return res;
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

  submitFeedback: async (payload) => {
    try {
      set({ feedbackLoading: true, feedbackError: null });

      const res = await agentApi.addOrderFeedback(payload);

      set({ feedbackLoading: false });

      return res;
    } catch (error) {
      set({
        feedbackLoading: false,
        feedbackError:
          error?.response?.data?.message || "Failed to submit feedback",
      });

      throw error;
    }
  },
}));
