import { create } from "zustand";

import { tiffinApi } from "../api/tiffinApi";

import Toast from "react-native-toast-message";

export const useTiffinStore = create((set, get) => ({
  /* =========================
       STATE
    ========================= */

  orders: [],

  loading: false,

  refreshing: false,

  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    hasMore: true,
  },

  filters: {
    status: "",
    from_date: "",
    to_date: "",
    order_id: "",
  },

  /* =========================
       SET FILTERS
    ========================= */

  setFilters: (filters) => {
    set((state) => ({
      filters: {
        ...state.filters,
        ...filters,
      },
    }));
  },

  /* =========================
       FETCH TIFFIN ORDERS
    ========================= */

  fetchOrders: async (page = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        set({
          refreshing: true,
        });
      } else {
        set({
          loading: true,
        });
      }

      const { filters, pagination } = get();

      const response = await tiffinApi.getAssignedOrders({
        ...filters,
        page,
        limit: pagination.limit,
      });

      const data = response?.data || [];

      const meta = response?.meta || {};

      set((state) => ({
        orders: page === 1 ? data : [...state.orders, ...data],

        pagination: {
          ...state.pagination,

          page,

          total: meta.total || 0,

          hasMore: data.length >= state.pagination.limit,
        },
      }));
    } catch (e) {
      console.log("FETCH TIFFIN ERROR:", e);

      Toast.show({
        type: "error",
        text1: "Failed to load tiffin orders",
      });
    } finally {
      set({
        loading: false,
        refreshing: false,
      });
    }
  },

  /* =========================
       LOAD MORE
    ========================= */

  loadMore: async () => {
    const { pagination, loading, refreshing } = get();

    if (loading || refreshing || !pagination.hasMore) {
      return;
    }

    await get().fetchOrders(pagination.page + 1);
  },

  /* =========================
       REFRESH
    ========================= */

  refreshOrders: async () => {
    await get().fetchOrders(1, true);
  },

  /* =========================
       PICKUP ORDER
    ========================= */

  pickupOrder: async (order_id) => {
    try {
      await tiffinApi.pickupOrder({
        order_id,
      });

      Toast.show({
        type: "success",
        text1: "Order picked up successfully",
      });

      await get().refreshOrders();

      return true;
    } catch (e) {
      console.log("PICKUP ERROR:", e);

      Toast.show({
        type: "error",
        text1: "Failed to pickup order",
      });

      return false;
    }
  },

  /* =========================
       DELIVER ORDER
    ========================= */

  deliverOrder: async (order_id) => {
    try {
      await tiffinApi.deliverOrder({
        order_id,
      });

      Toast.show({
        type: "success",
        text1: "Order delivered successfully",
      });

      await get().refreshOrders();

      return true;
    } catch (e) {
      console.log("DELIVER ERROR:", e);

      Toast.show({
        type: "error",
        text1: "Failed to deliver order",
      });

      return false;
    }
  },
}));
