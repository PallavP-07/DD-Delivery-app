import { create } from "zustand";
import { gigsApi } from "../api/gigsApi";

export const useGigsStore = create((set, get) => ({
  /* ---------------- STATE ---------------- */
  loading: false,
  error: null,

  slots: [],
  myBookings: [],

  selectedDate: null,

  /* ---------------- COMMON HANDLER ---------------- */
  handleRequest: async (apiCall, key = null) => {
    try {
      set({ loading: true, error: null });

      const res = await apiCall();

      if (key) {
        set({ [key]: res?.data?.data || res?.data });
      }

      set({ loading: false });

      return res;
    } catch (error) {
      console.log("Gigs Store Error:", error);

      set({
        loading: false,
        error: error?.response?.data?.message || "Something went wrong",
      });

      throw error;
    }
  },

  /* ---------------- SLOTS ---------------- */

  getSlots: async (date, status = "active") => {
    set({ selectedDate: date });

    return get().handleRequest(() => gigsApi.getSlots(date, status), "slots");
  },

  /* ---------------- BOOKINGS ---------------- */

  getMyBookings: async () => {
    return get().handleRequest(() => gigsApi.getMyBookings(), "myBookings");
  },

  /* ---------------- BOOK SLOT ---------------- */

  bookSlot: async (slotId) => {
    try {
      await get().handleRequest(() => gigsApi.bookSlot(slotId));

      // 🔄 refresh data after booking
      const date = get().selectedDate;

      if (date) {
        await get().getSlots(date);
      }

      await get().getMyBookings();
    } catch (err) {
      throw err;
    }
  },

  /* ---------------- CANCEL SLOT ---------------- */

  cancelSlot: async (slotId) => {
    console.log("Attempting to cancel slot with ID:", slotId); // Debug log
    try {
      await get().handleRequest(() => gigsApi.cancelSlot(slotId));

      const date = get().selectedDate;

      if (date) {
        await get().getSlots(date);
      }

      await get().getMyBookings();
    } catch (err) {
      throw err;
    }
  },

  /* ---------------- RESET ---------------- */

  resetGigsStore: () => {
    set({
      loading: false,
      error: null,
      slots: [],
      myBookings: [],
      selectedDate: null,
    });
  },
}));
