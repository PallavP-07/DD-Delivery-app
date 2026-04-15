import { create } from "zustand";

export const useLocationStore = create((set, get) => ({
  /* ---------------- STATE ---------------- */

  // 📍 Rider current live location
  currentLocation: null,

  /* ---------------- ACTIONS ---------------- */

  // 🔥 Set current GPS location
  setCurrentLocation: (coords) => {
    set({
      currentLocation: {
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
        heading: coords.heading,
        speed: coords.speed,
      },
    });
  },

  resetLocation: () => {
    set({
      currentLocation: null,
    });
  },
}));
