import * as Location from "expo-location";
import { Platform } from "react-native";
import { useLocationStore } from "../store/locationStore";
import { useAgentStore } from "../store/agentStore";

let subscription = null;

const MIN_TIME = 10000; // 10 sec
const MIN_DISTANCE = 0.0001; // ~10 meters

let lastSent = {
  time: 0,
  latitude: null,
  longitude: null,
};

/* ================= HELPERS ================= */

const shouldSendToServer = (coords) => {
  const now = Date.now();

  const timePassed = now - lastSent.time > MIN_TIME;

  const moved =
    !lastSent.latitude ||
    Math.abs(coords.latitude - lastSent.latitude) > MIN_DISTANCE ||
    Math.abs(coords.longitude - lastSent.longitude) > MIN_DISTANCE;

  return timePassed && moved;
};

const getTrackingConfig = (isOnDelivery = false) => ({
  accuracy: isOnDelivery
    ? Location.Accuracy.Highest
    : Location.Accuracy.Balanced,
  timeInterval: isOnDelivery ? 5000 : 15000,
  distanceInterval: isOnDelivery ? 5 : 20,
});

/* ================= START TRACKING ================= */

export const startTracking = async (isOnDelivery = false) => {
  try {
    // 📍 Get initial location (VERY IMPORTANT)
    const initial = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    useLocationStore.getState().setCurrentLocation(initial.coords);

    // 🛑 Clear old subscription
    if (subscription) {
      subscription.remove();
    }

    const config = getTrackingConfig(isOnDelivery);

    subscription = await Location.watchPositionAsync(
      config,
      async (location) => {
        const coords = location.coords;

        // 🧠 Always update UI store
        useLocationStore.getState().setCurrentLocation(coords);

        const { is_online, updateCurrentLocation } = useAgentStore.getState();

        // 🚫 Only send if online
        if (!is_online) return;

        // 🚀 Throttle logic
        if (shouldSendToServer(coords)) {
          lastSent = {
            time: Date.now(),
            latitude: coords.latitude,
            longitude: coords.longitude,
          };

          try {
            await updateCurrentLocation({
              latitude: coords.latitude,
              longitude: coords.longitude,
            });

            console.log("📡 Location sent");
          } catch (e) {
            console.log("❌ Failed to send location");
          }
        }
      },
    );

    console.log("✅ Tracking started");
    return true;
  } catch (e) {
    console.log("❌ Tracking error:", e.message);
    return false;
  }
};

/* ================= STOP TRACKING ================= */

export const stopTracking = () => {
  if (subscription) {
    subscription.remove();
    subscription = null;
    console.log("🛑 Tracking stopped");
  }
};

/* ================= MAIN CONTROL ================= */

export const setTrackingState = async (isOnline, isOnDelivery = false) => {
  if (!isOnline) {
    stopTracking();
    return;
  }

  return await startTracking(isOnDelivery);
};

export const ensureLocationEnabled = async () => {
  try {
    const enabled = await Location.hasServicesEnabledAsync();
    return enabled;
  } catch (e) {
    console.log("Location check error:", e);
    return false;
  }
};

export const checkAndRequestPermission = async () => {
  const { status } = await Location.getForegroundPermissionsAsync();

  if (status === "granted") return true;

  const res = await Location.requestForegroundPermissionsAsync();
  return res.status === "granted";
};
