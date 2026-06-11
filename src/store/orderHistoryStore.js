import { create } from "zustand";
import { historyApi } from "../api/orderHistory";

export const useHistoryStore = create((set, get) => ({
  /* ---------------- STATE ---------------- */

  wallet: null,
  totalTips: "0.00",
  orderHistory: [],
  codOrderHistory: [],
  tipOrderHistory: [],

  loading: false,
  error: null,

  /* ---------------- ACTIONS ---------------- */

  // 🧾 Wallet
  fetchWallet: async (force = false) => {
    // ✅ prevent refetch
    if (get().wallet && !force) return;

    try {
      set({ loading: true });

      const res = await historyApi.getWalletHistory();
      console.log(res);
      set({
        wallet: res.data?.wallet,
        totalTips: res.data?.total_tips,
        loading: false,
      });
    } catch (e) {
      set({ loading: false });
      console.log("Wallet error:", e);
    }
  },

  // 🍱 Orders
  fetchOrderHistory: async (params) => {
    try {
      set({ loading: true, error: null });

      const res = await historyApi.getOrderHistory(params);

      set({
        orderHistory: res.data?.data || [], // ✅ FIX (important)
        loading: false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // 💵 COD Orders
  fetchCodOrderHistory: async (params) => {
    try {
      set({ loading: true, error: null });

      const res = await historyApi.getCodOrderHistory(params);

      set({
        codOrderHistory: res?.data || [], // ✅ FIX
        loading: false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // 🎁 Tips
  fetchTipOrderHistory: async (params) => {
    try {
      set({ loading: true, error: null });

      const res = await historyApi.getTipOrderHistory(params);

      set({
        tipOrderHistory: res.data || [], // ✅ FIX
        loading: false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  /* ---------------- RESET ---------------- */

  resetHistory: () => {
    set({
      wallet: null,
      orderHistory: [],
      codOrderHistory: [],
      tipOrderHistory: [],
    });
  },
}));
