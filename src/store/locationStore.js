import { create } from "zustand";

export const useLocationStore = create((set, get) => ({
  /* ---------------- STATE ---------------- */

  // 📍 Rider current live location
  currentLocation: null,

  // 🍴 Restaurant (Mumbai - Andheri)
  restaurantLocation: {
    latitude: 19.1197,
    longitude: 72.8468,
  },

  // 🏠 Customer (Delivery location)
  customerLocation: {
    latitude: 19.1031,
    longitude: 72.8364,
  },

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

  // 🍴 Update restaurant location (optional)
  setRestaurantLocation: (coords) => {
    set({
      restaurantLocation: coords,
    });
  },

  // 🏠 Update customer location (optional)
  setCustomerLocation: (coords) => {
    set({
      customerLocation: coords,
    });
  },

  // 🧹 Reset all locations (logout / offline)
  resetLocation: () => {
    set({
      currentLocation: null,
    });
  },

  /* ---------------- HELPERS ---------------- */

  // 📏 Get distance (simple calc placeholder)
  getDistanceBetween: () => {
    const { currentLocation, customerLocation } = get();

    if (!currentLocation || !customerLocation) return null;

    const dx = currentLocation.latitude - customerLocation.latitude;
    const dy = currentLocation.longitude - customerLocation.longitude;

    return Math.sqrt(dx * dx + dy * dy);
  },
}));
