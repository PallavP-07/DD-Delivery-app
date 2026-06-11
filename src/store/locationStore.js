import { create } from "zustand";

export const useLocationStore =
  create((set) => ({

    /* ---------------- STATE ---------------- */

    currentLocation: null,

    /* ---------------- ACTIONS ---------------- */

    setCurrentLocation: (coords) => {

      set({
        currentLocation: {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          heading: coords.heading,
          speed: coords.speed,
          timestamp: Date.now(),
        },
      });
    },

    resetLocation: () => {

      set({
        currentLocation: null,
      });
    },
  }));