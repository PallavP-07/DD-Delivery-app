import { create } from "zustand";
import { agentApi } from "../api/agentApi";

export const useAgentStore = create((set, get) => ({
  /* ================= STATE ================= */
  loading: false,
  error: null,
  profile: null, // ✅ single source

  /* ================= COMMON HANDLER ================= */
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
      console.log("Agent Store Error:", error);

      set({
        loading: false,
        error: error?.response?.data?.message || "Something went wrong",
      });

      throw error;
    }
  },

  /* ================= PROFILE ================= */

  getProfile: async () => {
    return get().handleRequest(() => agentApi.getProfile(), "profile");
  },

  toggleOnlineStatus: async (status) => {
    try {
      set({ loading: true });

      const res = await agentApi.toggleOnlineStatus({
        is_online: status,
      });

      set((state) => ({
        loading: false,
        profile: {
          ...state.profile,
          is_online: status ? 1 : 0,
        },
      }));

      return res;
    } catch (error) {
      console.log("Toggle Error:", error);

      set({
        loading: false,
        error: error?.response?.data?.message || "Failed to update status",
      });

      throw error;
    }
  },

  /* ================= RESET ================= */

  resetAgentStore: () => {
    set({
      loading: false,
      error: null,
      profile: null,
    });
  },
}));
