// import * as Location from "expo-location";
// import * as TaskManager from "expo-task-manager";
// import { Alert, Linking, Platform } from "react-native";
// import { useLocationStore } from "../store/locationStore";

// const LOCATION_TASK = "background-location-task";

// /* ---------------- BACKGROUND TASK ---------------- */

// if (!TaskManager.isTaskDefined(LOCATION_TASK)) {
//   TaskManager.defineTask(LOCATION_TASK, ({ data, error }) => {
//     if (error) {
//       console.log("❌ Background Task Error:", error);
//       return;
//     }

//     const { locations } = data;

//     if (locations && locations.length > 0) {
//       const coords = locations[0].coords;

//       console.log("📍 Background Location:", coords);

//       // 🔥 store update
//       useLocationStore.getState().setCurrentLocation(coords);
//     }
//   });
// }
// /* ---------------- PERMISSION HANDLING ---------------- */

// // ✅ Request BOTH permissions properly
// export const requestLocationPermission = async () => {
//   try {
//     // 1️⃣ Foreground permission
//     const { status: fgStatus } =
//       await Location.requestForegroundPermissionsAsync();

//     if (fgStatus !== "granted") {
//       Alert.alert("Permission Required", "Location access is required", [
//         { text: "Open Settings", onPress: () => Linking.openSettings() },
//       ]);
//       return false;
//     }

//     // 2️⃣ Background permission (IMPORTANT)
//     const { status: bgStatus } =
//       await Location.requestBackgroundPermissionsAsync();

//     if (bgStatus !== "granted") {
//       Alert.alert(
//         "Background Location Required",
//         "Allow 'All the time' access for delivery tracking",
//         [{ text: "Open Settings", onPress: () => Linking.openSettings() }],
//       );
//       return false;
//     }

//     return true;
//   } catch (e) {
//     console.log("❌ Permission Error:", e.message);
//     return false;
//   }
// };

// /* ---------------- LOCATION CHECK ---------------- */

// export const checkLocationEnabled = async () => {
//   try {
//     return await Location.hasServicesEnabledAsync();
//   } catch (e) {
//     console.log("❌ Location check error:", e.message);
//     return false;
//   }
// };

// /* ---------------- FOREGROUND TRACKING ---------------- */

// export const startLiveTracking = async (callback) => {
//   try {
//     const subscription = await Location.watchPositionAsync(
//       {
//         accuracy: Location.Accuracy.High,
//         timeInterval: 5000,
//         distanceInterval: 5,
//       },
//       (location) => {
//         const coords = location.coords;

//         console.log("📍 Live Location:", coords);

//         // 🔥 store update
//         useLocationStore.getState().setCurrentLocation(coords);

//         if (callback) callback(coords);
//       },
//     );

//     return subscription;
//   } catch (e) {
//     console.log("❌ Live tracking error:", e.message);
//     return null;
//   }
// };

// /* ---------------- BACKGROUND TRACKING ---------------- */

// export const startBackgroundTracking = async () => {
//   try {
//     // ⚠️ Check permission again (extra safety)
//     const { status } = await Location.getBackgroundPermissionsAsync();

//     if (status !== "granted") {
//       console.log("❌ Background permission not granted");
//       return;
//     }

//     const hasStarted =
//       await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

//     if (!hasStarted) {
//       await Location.startLocationUpdatesAsync(LOCATION_TASK, {
//         accuracy: Location.Accuracy.High,
//         timeInterval: 10000,
//         distanceInterval: 10,
//         showsBackgroundLocationIndicator: true,

//         // 🔥 Android specific
//         ...(Platform.OS === "android" && {
//           foregroundService: {
//             notificationTitle: "Tracking Location",
//             notificationBody: "Location is being used for delivery",
//           },
//         }),
//       });

//       console.log("🚀 Background tracking started");
//     }
//   } catch (e) {
//     console.log("❌ Background tracking error:", e.message);
//   }
// };

// /* ---------------- STOP TRACKING (IMPORTANT) ---------------- */

// export const stopBackgroundTracking = async () => {
//   try {
//     const hasStarted =
//       await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

//     if (hasStarted) {
//       await Location.stopLocationUpdatesAsync(LOCATION_TASK);
//       console.log("🛑 Background tracking stopped");
//     }
//   } catch (e) {
//     console.log("❌ Stop tracking error:", e.message);
//   }
// };


import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { Alert, Linking, Platform, AppState } from "react-native";
import { useLocationStore } from "../store/locationStore";

const LOCATION_TASK = "background-location-task";

/* ---------------- CONFIG ---------------- */

const MIN_DISTANCE = 0.0002; // ~20 meters

let liveSubscription = null;
let lastSentLocation = null;

/* ---------------- HELPERS ---------------- */

const shouldSend = (prev, curr) => {
  if (!prev) return true;

  const d =
    Math.abs(prev.latitude - curr.latitude) +
    Math.abs(prev.longitude - curr.longitude);

  return d > MIN_DISTANCE;
};

/* ---------------- BACKGROUND TASK ---------------- */

if (!TaskManager.isTaskDefined(LOCATION_TASK)) {
  TaskManager.defineTask(LOCATION_TASK, ({ data, error }) => {
    if (error) {
      console.log("❌ Background Task Error:", error);
      return;
    }

    const { locations } = data || {};

    if (locations?.length > 0) {
      const coords = locations[locations.length - 1].coords;

      if (shouldSend(lastSentLocation, coords)) {
        lastSentLocation = coords;

        if (__DEV__) console.log("📍 Background:", coords);

        useLocationStore.getState().setCurrentLocation(coords);
      }
    }
  });
}

/* ---------------- PERMISSIONS ---------------- */

export const ensureLocationPermission = async () => {
  try {
    const fg = await Location.getForegroundPermissionsAsync();

    if (fg.status !== "granted") {
      const req = await Location.requestForegroundPermissionsAsync();
      if (req.status !== "granted") return false;
    }

    if (Platform.OS === "ios") {
      const bg = await Location.getBackgroundPermissionsAsync();

      if (bg.status !== "granted") {
        const req = await Location.requestBackgroundPermissionsAsync();
        if (req.status !== "granted") return false;
      }
    }

    return true;
  } catch (e) {
    console.log("❌ Permission Error:", e.message);
    return false;
  }
};

/* ---------------- GPS ENABLE ---------------- */

export const ensureLocationEnabled = async () => {
  const enabled = await Location.hasServicesEnabledAsync();

  if (!enabled) {
    Alert.alert(
      "Turn on GPS",
      "Please enable location services",
      [{ text: "Open Settings", onPress: () => Linking.openSettings() }]
    );
    return false;
  }

  return true;
};

/* ---------------- TRACK CONFIG ---------------- */

const getTrackingConfig = (isOnDelivery = false) => ({
  accuracy: isOnDelivery
    ? Location.Accuracy.Highest
    : Location.Accuracy.Balanced,

  timeInterval: isOnDelivery ? 5000 : 15000,
  distanceInterval: isOnDelivery ? 5 : 20,
});

/* ---------------- FOREGROUND ---------------- */

export const startLiveTracking = async (callback, isOnDelivery = false) => {
  try {
    if (liveSubscription) {
      liveSubscription.remove(); // reset
    }

    const config = getTrackingConfig(isOnDelivery);

    liveSubscription = await Location.watchPositionAsync(
      config,
      (location) => {
        const coords = location.coords;

        if (shouldSend(lastSentLocation, coords)) {
          lastSentLocation = coords;

          if (__DEV__) console.log("📍 Live:", coords);

          useLocationStore.getState().setCurrentLocation(coords);

          callback?.(coords);
        }
      }
    );
  } catch (e) {
    console.log("❌ Live tracking error:", e.message);
  }
};

export const stopLiveTracking = () => {
  liveSubscription?.remove();
  liveSubscription = null;
};

/* ---------------- BACKGROUND ---------------- */

export const startBackgroundTracking = async (isOnDelivery = false) => {
  try {
    const started =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (started) return;

    const config = getTrackingConfig(isOnDelivery);

    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      ...config,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,

      ...(Platform.OS === "android" && {
        foregroundService: {
          notificationTitle: "Delivery Tracking Active",
          notificationBody: "Tracking your location for orders",
        },
      }),
    });

    console.log("🚀 Background tracking started");
  } catch (e) {
    console.log("❌ Background error:", e.message);

    // retry once
    setTimeout(() => startBackgroundTracking(isOnDelivery), 5000);
  }
};

export const stopBackgroundTracking = async () => {
  try {
    const started =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (started) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK);
      console.log("🛑 Background stopped");
    }
  } catch (e) {
    console.log("❌ Stop error:", e.message);
  }
};

/* ---------------- MASTER CONTROL ---------------- */

export const setTrackingState = async (
  isOnline,
  isOnDelivery = false,
  callback = null
) => {
  if (!isOnline) {
    stopLiveTracking();
    await stopBackgroundTracking();
    return;
  }

  const hasPermission = await ensureLocationPermission();
  if (!hasPermission) return false;

  const enabled = await ensureLocationEnabled();
  if (!enabled) return false;

  await startLiveTracking(callback, isOnDelivery);
  await startBackgroundTracking(isOnDelivery);

  return true;
};

/* ---------------- APP RESUME ---------------- */

export const initLocationRecovery = () => {
  const sub = AppState.addEventListener("change", async (state) => {
    if (state === "active") {
      const running =
        await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

      if (!running) {
        console.log("🔁 Restarting tracking...");
        startBackgroundTracking();
      }
    }
  });

  return () => sub.remove();
};