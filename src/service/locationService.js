import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { Alert, Linking, Platform } from "react-native";
import { useLocationStore } from "../store/locationStore";

const LOCATION_TASK = "background-location-task";

/* ---------------- BACKGROUND TASK ---------------- */

if (!TaskManager.isTaskDefined(LOCATION_TASK)) {
  TaskManager.defineTask(LOCATION_TASK, ({ data, error }) => {
    if (error) {
      console.log("❌ Background Task Error:", error);
      return;
    }

    const { locations } = data;

    if (locations && locations.length > 0) {
      const coords = locations[0].coords;

      console.log("📍 Background Location:", coords);

      // 🔥 store update
      useLocationStore.getState().setCurrentLocation(coords);
    }
  });
}
/* ---------------- PERMISSION HANDLING ---------------- */

// ✅ Request BOTH permissions properly
export const requestLocationPermission = async () => {
  try {
    // 1️⃣ Foreground permission
    const { status: fgStatus } =
      await Location.requestForegroundPermissionsAsync();

    if (fgStatus !== "granted") {
      Alert.alert("Permission Required", "Location access is required", [
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]);
      return false;
    }

    // 2️⃣ Background permission (IMPORTANT)
    const { status: bgStatus } =
      await Location.requestBackgroundPermissionsAsync();

    if (bgStatus !== "granted") {
      Alert.alert(
        "Background Location Required",
        "Allow 'All the time' access for delivery tracking",
        [{ text: "Open Settings", onPress: () => Linking.openSettings() }],
      );
      return false;
    }

    return true;
  } catch (e) {
    console.log("❌ Permission Error:", e.message);
    return false;
  }
};

/* ---------------- LOCATION CHECK ---------------- */

export const checkLocationEnabled = async () => {
  try {
    return await Location.hasServicesEnabledAsync();
  } catch (e) {
    console.log("❌ Location check error:", e.message);
    return false;
  }
};

/* ---------------- FOREGROUND TRACKING ---------------- */

export const startLiveTracking = async (callback) => {
  try {
    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 5,
      },
      (location) => {
        const coords = location.coords;

        console.log("📍 Live Location:", coords);

        // 🔥 store update
        useLocationStore.getState().setCurrentLocation(coords);

        if (callback) callback(coords);
      },
    );

    return subscription;
  } catch (e) {
    console.log("❌ Live tracking error:", e.message);
    return null;
  }
};

/* ---------------- BACKGROUND TRACKING ---------------- */

export const startBackgroundTracking = async () => {
  try {
    // ⚠️ Check permission again (extra safety)
    const { status } = await Location.getBackgroundPermissionsAsync();

    if (status !== "granted") {
      console.log("❌ Background permission not granted");
      return;
    }

    const hasStarted =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (!hasStarted) {
      await Location.startLocationUpdatesAsync(LOCATION_TASK, {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000,
        distanceInterval: 10,
        showsBackgroundLocationIndicator: true,

        // 🔥 Android specific
        ...(Platform.OS === "android" && {
          foregroundService: {
            notificationTitle: "Tracking Location",
            notificationBody: "Location is being used for delivery",
          },
        }),
      });

      console.log("🚀 Background tracking started");
    }
  } catch (e) {
    console.log("❌ Background tracking error:", e.message);
  }
};

/* ---------------- STOP TRACKING (IMPORTANT) ---------------- */

export const stopBackgroundTracking = async () => {
  try {
    const hasStarted =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (hasStarted) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK);
      console.log("🛑 Background tracking stopped");
    }
  } catch (e) {
    console.log("❌ Stop tracking error:", e.message);
  }
};
