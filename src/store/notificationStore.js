import { create } from "zustand";
import { notificationApi } from "../api/notficationApi";

export const useNotificationStore = create((set) => ({
  /* ================= STATE ================= */
  fcmLoading: false,

  /* ================= UPDATE FCM TOKEN ================= */
  updateFcmToken: async (payload) => {
    try {
      set({ fcmLoading: true });

      await notificationApi.updateFcmToken(payload);

      set({ fcmLoading: false });
    } catch (e) {
      console.log("Update FCM token failed:", e);
      set({ fcmLoading: false });
      throw e;
    }
  },

  /* ================= DELETE FCM TOKEN ================= */
  deleteFcmToken: async () => {
    try {
      set({ fcmLoading: true });

      const res = await notificationApi.deleteFcmToken(); // ✅ FIXED NAME
      console.log(res);
      set({ fcmLoading: false });
    } catch (e) {
      console.log("Delete FCM token failed:", e);
      set({ fcmLoading: false });
      throw e;
    }
  },

  /* ================= RESET ================= */
  reset: () =>
    set({
      fcmLoading: false,
    }),
}));
