import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

import { Platform } from "react-native";

import { LOCATION_TASK } from "../utils/locationTask";

import { syncLocation } from "./locationSync";

const LOCATION_NOTIFICATION = {
  notificationTitle: "Delivery Tracking Active",

  notificationBody: "Tracking your live location for delivery updates",
};

let starting = false;

let foregroundSubscription = null;

/* =========================
   GPS CHECK
========================= */

export const ensureLocationEnabled = async () => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return !!location?.coords;
  } catch (e) {
    console.log("GPS CHECK ERROR:", e);

    return false;
  }
};

/* =========================
   FOREGROUND PERMISSION
========================= */

export const requestForegroundPermission = async () => {
  try {
    const current = await Location.getForegroundPermissionsAsync();

    // already granted
    if (current.granted) {
      return {
        granted: true,
        blocked: false,
      };
    }

    // ask permission
    const requested = await Location.requestForegroundPermissionsAsync();

    return {
      granted: requested.status === "granted",

      blocked: requested.canAskAgain === false,
    };
  } catch (e) {
    console.log("FG PERMISSION ERROR:", e);

    return {
      granted: false,
      blocked: false,
    };
  }
};

/* =========================
   MAIN PERMISSION CHECK
========================= */

export const checkAndRequestPermission = async () => {
  try {
    return await requestForegroundPermission();
  } catch (e) {
    console.log("CHECK PERMISSION ERROR:", e);

    return {
      granted: false,
      blocked: false,
    };
  }
};

/* =========================
   GET LOCATION
========================= */

export const getCurrentLocation = async () => {
  try {
    let location = await Location.getLastKnownPositionAsync();

    if (!location) {
      location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    }

    return location;
  } catch (e) {
    console.log("GET LOCATION ERROR:", e);

    return null;
  }
};

/* =========================
   FOREGROUND TRACKING
========================= */

export const startForegroundTracking = async () => {
  try {
    // already running
    if (foregroundSubscription) {
      console.log("⚠️ Foreground tracking already active");

      return true;
    }

    foregroundSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,

        timeInterval: 5000,
        distanceInterval: 0,
      },

      async (location) => {
        console.log("WATCH POSITION FIRED");
        const coords = location.coords;

        await syncLocation(coords, "foreground");
      },
    );

    console.log("✅ Foreground tracking started");

    return true;
  } catch (e) {
    console.log("FG TRACKING ERROR:", e);

    return false;
  }
};

export const stopForegroundTracking = () => {
  try {
    if (foregroundSubscription) {
      foregroundSubscription.remove();

      foregroundSubscription = null;

      console.log("🛑 Foreground tracking stopped");
    }
  } catch (e) {
    console.log("STOP FG ERROR:", e);
  }
};

/* =========================
   BACKGROUND TRACKING
========================= */

export const startTracking = async (isOnDelivery = false) => {
  try {
    if (starting) {
      console.log("⚠️ Background tracking already starting");

      return true;
    }

    starting = true;

    // permission
    const fg = await requestForegroundPermission();

    if (!fg.granted) {
      starting = false;

      return false;
    }

    const bg = await requestBackgroundPermission();

    console.log("BACKGROUND PERMISSION:", JSON.stringify(bg, null, 2));

    if (!bg.granted) {
      starting = false;

      return false;
    }
    // gps enabled
    const enabled = await ensureLocationEnabled();

    if (!enabled) {
      starting = false;

      return false;
    }
    console.log("LOCATION TASK:", LOCATION_TASK);
    // task exists
    const isTaskDefined = TaskManager.isTaskDefined(LOCATION_TASK);
    console.log("TASK DEFINED:", isTaskDefined);

    if (!isTaskDefined) {
      console.log("❌ LOCATION TASK NOT DEFINED");

      starting = false;

      return false;
    }

    // already running
    const alreadyStarted =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (alreadyStarted) {
      console.log("⚠️ Background tracking already active");

      starting = false;

      return true;
    }

    // warmup
    try {
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    } catch (e) {
      console.log("GPS warmup failed:", e);
    }

    await new Promise((resolve) => setTimeout(resolve, 800));

    // start bg tracking
    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: isOnDelivery
        ? Location.Accuracy.High
        : Location.Accuracy.Balanced,

      timeInterval: isOnDelivery ? 5000 : 15000,

      distanceInterval: 0,

      deferredUpdatesInterval: 0,

      pausesUpdatesAutomatically: false,

      showsBackgroundLocationIndicator: Platform.OS === "ios",

      foregroundService: {
        notificationTitle: LOCATION_NOTIFICATION.notificationTitle,

        notificationBody: LOCATION_NOTIFICATION.notificationBody,

        notificationColor: "#4CAF50",
      },
    });

    const started =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (!started) {
      throw new Error("Location tracking failed to start");
    }

    console.log("✅ Background tracking started");

    starting = false;

    return true;
  } catch (e) {
    console.log("START TRACKING ERROR:", e);

    starting = false;

    return false;
  }
};

/* =========================
   STOP BG TRACKING
========================= */

export const stopTracking = async () => {
  try {
    const started =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (started) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK);

      console.log("🛑 Background tracking stopped");
    }

    return true;
  } catch (e) {
    console.log("STOP TRACKING ERROR:", e);

    return false;
  } finally {
    starting = false;
  }
};

/* =========================
   MAIN TRACKING CONTROL
========================= */

export const setTrackingState = async (isOnline, isOnDelivery = false) => {
  try {
    // OFFLINE
    if (!isOnline) {
      stopForegroundTracking();

      await stopTracking();

      return true;
    }

    // foreground realtime
    const fgStarted = await startForegroundTracking();

    if (!fgStarted) {
      console.log("❌ Foreground tracking failed");

      return false;
    }

    const bgStarted = await startTracking(isOnDelivery);

    if (!bgStarted) {
      console.log("❌ Background tracking failed");

      return false;
    }

    console.log("✅ Hybrid tracking active");

    return true;
  } catch (e) {
    console.log("TRACKING STATE ERROR:", e);

    return false;
  }
};

/* =========================
   TRACKING STATUS
========================= */

export const isTrackingRunning = async () => {
  try {
    return await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  } catch (e) {
    console.log("TRACK STATUS ERROR:", e);

    return false;
  }
};

/* =========================
   HEARTBEAT RECOVERY
========================= */

export const ensureTrackingAlive = async (isOnline) => {
  try {
    if (!isOnline) {
      return;
    }

    if (!foregroundSubscription) {
      await startForegroundTracking();
    }

    const bgRunning = await isTrackingRunning();

    if (!bgRunning) {
      await startTracking();
    }
  } catch (e) {
    console.log("HEARTBEAT ERROR:", e);
  }
};
export const requestBackgroundPermission = async () => {
  try {
    const current = await Location.getBackgroundPermissionsAsync();

    if (current.granted) {
      return {
        granted: true,
        blocked: false,
      };
    }

    const requested = await Location.requestBackgroundPermissionsAsync();

    return {
      granted: requested.granted,
      blocked: requested.canAskAgain === false,
    };
  } catch (e) {
    return {
      granted: false,
      blocked: false,
    };
  }
};
