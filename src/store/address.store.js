// lib/stores/addressStore.ts
import { create } from "zustand";

export const useAddressStore = create((set) => ({
  addressData: null,
  setAddressData: (data) => set({ addressData: data }),
  clearAddress: () => set({ addressData: null }),
}));
