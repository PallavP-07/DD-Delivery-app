import { create } from "zustand";
import { agentApi } from "../api/agentApi";

/* ================= STATUS MAPPER ================= */

const mapDeliveryStatus = (order) => {
  if (!order.delivery_agent) return "pending";

  switch (order.delivery_agent?.status) {
    case "on_way":
      return "accepted";
    case "picked_up":
      return "picked";
    case "delivered":
      return "delivered";
    default:
      return "accepted";
  }
};

/* ================= FORMATTER ================= */

const formatOrder = (order) => ({
  orderId: String(order.order_id),

  status: mapDeliveryStatus(order),

  customerName: order.customer?.name || "Customer",
  time: order.created_at,

  items: order.items?.map((i) => i.name) || [],
  total: order.payment?.total,

  phone: order.customer?.phone,
  address:
    order.customer?.building_complex_name || order.drop_location?.building,

  raw: order,
});

export const useDeliveryStore = create((set, get) => ({
  /* ================= STATE ================= */

  orders: [],
  loading: false,
  error: null,
  sheetOpen: false,

  /* ================= SOCKET ================= */

  upsertOrder: (order) =>
    set((state) => {
      const index = state.orders.findIndex((o) => o.orderId === order.orderId);

      if (index >= 0) {
        const updated = [...state.orders];
        updated[index] = { ...updated[index], ...order };
        return { orders: updated };
      }

      return { orders: [order, ...state.orders] };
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
    console.log(res);
    // 🔥 refresh active orders (moves to accepted list)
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
}));
