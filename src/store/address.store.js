// lib/stores/addressStore.ts
import { create } from "zustand";

export const useAddressStore = create((set) => ({
  addressData: {
    room: "",
    floor: "",
    building: "",
    landmark: "",
    pincode: "",
    latitude: "",
    longitude: "",
  },

  setAddressData: (data) =>
    set((state) => ({
      addressData: {
        ...state.addressData,
        ...data,
      },
    })),

  clearAddress: () =>
    set({
      addressData: {
        room: "",
        floor: "",
        building: "",
        landmark: "",
        pincode: "",
        latitude: "",
        longitude: "",
      },
    }),
}));
