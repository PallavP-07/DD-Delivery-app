import { create } from "zustand";
import { walletApi } from "../api/walletApi";

export const useWalletStore = create((set, get) => ({
  loading: false,
  error: null,

  withdrawHistory: [],
  depositHistory: [], // ✅ ADD THIS

  handleRequest: async (apiCall, key = null) => {
    try {
      set({ loading: true, error: null });

      const res = await apiCall();

      if (key) {
        set({ [key]: res?.data });
      }

      set({ loading: false });

      return res;
    } catch (error) {
      console.log("Wallet Store Error:", error);

      set({
        loading: false,
        error: error?.response?.data?.message || "Something went wrong",
      });

      throw error;
    }
  },

  withdraw: async (amount) => {
    return get().handleRequest(() => walletApi.withdraw({ amount }));
  },

  getWithdrawHistory: async () => {
    return get().handleRequest(
      () => walletApi.getWithdrawHistory(),
      "withdrawHistory",
    );
  },

  // ✅ NEW
  getDepositHistory: async () => {
    return get().handleRequest(
      () => walletApi.getDepositHistory(),
      "depositHistory",
    );
  },

  createDepositOrder: async (amount) => {
    return get().handleRequest(() => walletApi.deposit({ amount }));
  },

  verifyDeposit: async (payload) => {
    return get().handleRequest(() => walletApi.verifyDeposit(payload));
  },

  resetWalletStore: () => {
    set({
      loading: false,
      error: null,
      withdrawHistory: [],
      depositHistory: [], // ✅ RESET ALSO
    });
  },
}));
