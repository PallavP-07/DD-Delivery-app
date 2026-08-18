import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { Platform } from "react-native";

import { LOCATION_TASK } from "../utils/locationTask";
import { syncLocation } from "./locationSync";

const LOCATION_NOTIFICATION = {
  notificationTitle: "Delivery Tracking Active",
  notificationBody: "Your location is being used for delivery tracking.",
};

const FOREGROUND_INTERVAL = 15000;
const BACKGROUND_INTERVAL = 15000;

let starting = false;
let foregroundSubscription = null;

/* =========================================================
   GPS / LOCATION SERVICES
========================================================= */

export const ensureLocationEnabled = async () => {
  try {
    return await Location.hasServicesEnabledAsync();
  } catch (error) {
    console.log("❌ LOCATION SERVICES CHECK ERROR:", error);
    return false;
  }
};

/* =========================================================
   FOREGROUND PERMISSION
========================================================= */

export const getForegroundPermission = async () => {
  try {
    return await Location.getForegroundPermissionsAsync();
  } catch (error) {
    console.log("❌ GET FG PERMISSION ERROR:", error);

    return {
      granted: false,
      status: "denied",
      canAskAgain: false,
    };
  }
};

export const requestForegroundPermission = async () => {
  try {
    const current = await Location.getForegroundPermissionsAsync();

    console.log("📍 FG PERMISSION BEFORE:", {
      status: current.status,
      granted: current.granted,
      canAskAgain: current.canAskAgain,
    });

    if (current.granted) {
      return {
        granted: true,
        blocked: false,
        canAskAgain: current.canAskAgain,
        status: current.status,
      };
    }

    const requested = await Location.requestForegroundPermissionsAsync();

    console.log("📍 FG PERMISSION AFTER:", {
      status: requested.status,
      granted: requested.granted,
      canAskAgain: requested.canAskAgain,
    });

    return {
      granted: requested.granted,
      blocked: requested.canAskAgain === false,
      canAskAgain: requested.canAskAgain,
      status: requested.status,
    };
  } catch (error) {
    console.log("❌ FG PERMISSION ERROR:", error);

    return {
      granted: false,
      blocked: false,
      canAskAgain: false,
      status: "denied",
    };
  }
};

/* =========================================================
   BACKGROUND PERMISSION
========================================================= */

export const getBackgroundPermission = async () => {
  try {
    return await Location.getBackgroundPermissionsAsync();
  } catch (error) {
    console.log("❌ GET BG PERMISSION ERROR:", error);

    return {
      granted: false,
      status: "denied",
      canAskAgain: false,
    };
  }
};

export const requestBackgroundPermission = async () => {
  try {
    const current = await Location.getBackgroundPermissionsAsync();

    console.log("📍 BG PERMISSION BEFORE:", {
      status: current.status,
      granted: current.granted,
      canAskAgain: current.canAskAgain,
    });

    /* Already granted */
    if (current.granted) {
      return {
        granted: true,
        blocked: false,
        canAskAgain: current.canAskAgain,
        status: current.status,
      };
    }

    /*
     * IMPORTANT:
     *
     * We try only when the OS allows another request.
     *
     * On iOS, Allow Once can cause this request to
     * silently remain denied. This is expected.
     */
    if (!current.canAskAgain) {
      return {
        granted: false,
        blocked: true,
        canAskAgain: false,
        status: current.status,
      };
    }

    const requested = await Location.requestBackgroundPermissionsAsync();

    console.log("📍 BG PERMISSION AFTER:", {
      status: requested.status,
      granted: requested.granted,
      canAskAgain: requested.canAskAgain,
    });

    return {
      granted: requested.granted,
      blocked: requested.canAskAgain === false,
      canAskAgain: requested.canAskAgain,
      status: requested.status,
    };
  } catch (error) {
    console.log("❌ BG PERMISSION ERROR:", error);

    return {
      granted: false,
      blocked: false,
      canAskAgain: false,
      status: "denied",
    };
  }
};

/* =========================================================
   MAIN PERMISSION CHECK
========================================================= */

export const checkAndRequestPermission = async () => {
  try {
    const servicesEnabled = await ensureLocationEnabled();

    if (!servicesEnabled) {
      return {
        success: false,
        reason: "location_services_disabled",
        foreground: false,
        background: false,
      };
    }

    const foreground = await requestForegroundPermission();

    if (!foreground.granted) {
      return {
        success: false,
        reason: "foreground_denied",
        foreground: false,
        background: false,
        foregroundPermission: foreground,
      };
    }

    const background = await getBackgroundPermission();

    return {
      success: true,
      reason: background.granted ? "all_granted" : "background_not_granted",

      foreground: true,
      background: background.granted,

      foregroundPermission: foreground,
      backgroundPermission: background,
    };
  } catch (error) {
    console.log("❌ PERMISSION CHECK ERROR:", error);

    return {
      success: false,
      reason: "error",
      foreground: false,
      background: false,
    };
  }
};

/* =========================================================
   GET CURRENT LOCATION
========================================================= */

export const getCurrentLocation = async () => {
  try {
    const lastKnown = await Location.getLastKnownPositionAsync();

    if (lastKnown) {
      return lastKnown;
    }

    const current = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return current;
  } catch (error) {
    console.log("❌ GET LOCATION ERROR:", error);

    return null;
  }
};

/* =========================================================
   FOREGROUND TRACKING
========================================================= */

export const startForegroundTracking = async () => {
  try {
    if (foregroundSubscription) {
      console.log("⚠️ Foreground tracking already active");

      return true;
    }

    const permission = await Location.getForegroundPermissionsAsync();

    if (!permission.granted) {
      console.log("❌ Cannot start foreground tracking: permission missing");

      return false;
    }

    const enabled = await ensureLocationEnabled();

    if (!enabled) {
      console.log("❌ Cannot start foreground tracking: GPS disabled");

      return false;
    }

    foregroundSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,

        timeInterval: FOREGROUND_INTERVAL,

        distanceInterval: 0,
      },

      async (location) => {
        try {
          console.log("📍 WATCH POSITION FIRED");

          const coords = location?.coords;

          if (!coords || coords.latitude == null || coords.longitude == null) {
            return;
          }

          await syncLocation(coords, "foreground");
        } catch (error) {
          console.log("❌ FOREGROUND LOCATION SYNC ERROR:", error);
        }
      },
    );

    console.log("✅ Foreground tracking started");

    return true;
  } catch (error) {
    console.log("❌ FG TRACKING ERROR:", error);

    foregroundSubscription = null;

    return false;
  }
};

/* =========================================================
   STOP FOREGROUND TRACKING
========================================================= */

export const stopForegroundTracking = () => {
  try {
    if (!foregroundSubscription) {
      return;
    }

    foregroundSubscription.remove();

    foregroundSubscription = null;

    console.log("🛑 Foreground tracking stopped");
  } catch (error) {
    console.log("❌ STOP FG ERROR:", error);

    foregroundSubscription = null;
  }
};

/* =========================================================
   BACKGROUND TRACKING
========================================================= */

export const startTracking = async (isOnDelivery = false) => {
  try {
    if (starting) {
      console.log("⚠️ Background tracking already starting");

      return true;
    }

    starting = true;

    /* -----------------------------------------
       GPS
    ----------------------------------------- */

    const enabled = await ensureLocationEnabled();

    if (!enabled) {
      console.log("❌ GPS/location services disabled");

      return false;
    }

    /* -----------------------------------------
       BACKGROUND PERMISSION
    ----------------------------------------- */

    const background = await Location.getBackgroundPermissionsAsync();

    console.log("📍 BG PERMISSION FOR TRACKING:", {
      granted: background.granted,
      status: background.status,
      canAskAgain: background.canAskAgain,
    });

    /*
     * IMPORTANT:
     *
     * No background permission =
     * don't start background task.
     *
     * But this DOES NOT mean rider goes offline.
     *
     * Foreground tracking continues.
     */
    if (!background.granted) {
      console.log("⚠️ Background permission unavailable");

      return false;
    }

    /* -----------------------------------------
       TASK CHECK
    ----------------------------------------- */

    const isTaskDefined = TaskManager.isTaskDefined(LOCATION_TASK);

    console.log("📍 LOCATION TASK:", LOCATION_TASK);

    console.log("📍 TASK DEFINED:", isTaskDefined);

    if (!isTaskDefined) {
      console.log("❌ LOCATION TASK NOT DEFINED");

      return false;
    }

    /* -----------------------------------------
       ALREADY RUNNING
    ----------------------------------------- */

    const alreadyStarted =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (alreadyStarted) {
      console.log("⚠️ Background tracking already active");

      return true;
    }

    /* -----------------------------------------
       GPS WARMUP
    ----------------------------------------- */

    try {
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    } catch (error) {
      console.log("⚠️ GPS warmup failed:", error);
    }

    /* -----------------------------------------
       START BACKGROUND
    ----------------------------------------- */

    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: isOnDelivery
        ? Location.Accuracy.High
        : Location.Accuracy.Balanced,

      timeInterval: isOnDelivery ? 5000 : BACKGROUND_INTERVAL,

      distanceInterval: 0,

      deferredUpdatesInterval: 0,

      pausesUpdatesAutomatically: false,

      showsBackgroundLocationIndicator: Platform.OS === "ios",

      ...(Platform.OS === "android"
        ? {
            foregroundService: {
              notificationTitle: LOCATION_NOTIFICATION.notificationTitle,

              notificationBody: LOCATION_NOTIFICATION.notificationBody,

              notificationColor: "#4CAF50",
            },
          }
        : {}),
    });

    const started =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (!started) {
      throw new Error("Background location tracking failed to start");
    }

    console.log("✅ Background tracking started");

    return true;
  } catch (error) {
    console.log("❌ START TRACKING ERROR:", error);

    return false;
  } finally {
    starting = false;
  }
};

/* =========================================================
   STOP BACKGROUND TRACKING
========================================================= */

export const stopTracking = async () => {
  try {
    const started =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    if (started) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK);

      console.log("🛑 Background tracking stopped");
    }

    return true;
  } catch (error) {
    console.log("❌ STOP TRACKING ERROR:", error);

    return false;
  } finally {
    starting = false;
  }
};

/* =========================================================
   START BACKGROUND IF AVAILABLE
========================================================= */

export const tryStartBackgroundTracking = async (isOnDelivery = false) => {
  try {
    const background = await Location.getBackgroundPermissionsAsync();

    if (!background.granted) {
      console.log("ℹ️ Background permission not granted");

      return {
        started: false,
        permissionGranted: false,
      };
    }

    const started = await startTracking(isOnDelivery);

    return {
      started,
      permissionGranted: true,
    };
  } catch (error) {
    console.log("❌ TRY BG TRACKING ERROR:", error);

    return {
      started: false,
      permissionGranted: false,
    };
  }
};

/* =========================================================
   MAIN TRACKING CONTROL
========================================================= */

export const setTrackingState = async (isOnline, isOnDelivery = false) => {
  try {
    /* =========================================
       OFFLINE
    ========================================= */

    if (!isOnline) {
      stopForegroundTracking();

      await stopTracking();

      console.log("🔴 Tracking completely stopped");

      return {
        success: true,
        foreground: false,
        background: false,
      };
    }

    /* =========================================
       GPS
    ========================================= */

    const enabled = await ensureLocationEnabled();

    if (!enabled) {
      console.log("❌ Location services disabled");

      return {
        success: false,
        foreground: false,
        background: false,
        reason: "location_services_disabled",
      };
    }

    /* =========================================
       FOREGROUND PERMISSION
    ========================================= */

    const foreground = await Location.getForegroundPermissionsAsync();

    if (!foreground.granted) {
      console.log("❌ Foreground permission missing");

      return {
        success: false,
        foreground: false,
        background: false,
        reason: "foreground_permission_missing",
      };
    }

    /* =========================================
       START FOREGROUND
    ========================================= */

    const foregroundStarted = await startForegroundTracking();

    if (!foregroundStarted) {
      console.log("❌ Foreground tracking failed");

      return {
        success: false,
        foreground: false,
        background: false,
        reason: "foreground_tracking_failed",
      };
    }

    /* =========================================
       BACKGROUND
       
       IMPORTANT:
       Don't fail Online if this fails.
    ========================================= */

    const background = await tryStartBackgroundTracking(isOnDelivery);

    console.log("📍 TRACKING STATE:", {
      foreground: true,
      background: background.started,
      backgroundPermission: background.permissionGranted,
    });

    /* =========================================
       ONLINE SUCCESS
    ========================================= */

    return {
      success: true,

      foreground: true,

      background: background.started,

      backgroundPermission: background.permissionGranted,

      backgroundMissing: !background.permissionGranted,
    };
  } catch (error) {
    console.log("❌ TRACKING STATE ERROR:", error);

    return {
      success: false,
      foreground: false,
      background: false,
      reason: "tracking_error",
    };
  }
};

/* =========================================================
   TRACKING STATUS
========================================================= */

export const isTrackingRunning = async () => {
  try {
    return await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  } catch (error) {
    console.log("❌ TRACK STATUS ERROR:", error);

    return false;
  }
};

/* =========================================================
   BACKGROUND STATUS
========================================================= */

export const getTrackingPermissionStatus = async () => {
  try {
    const foreground = await Location.getForegroundPermissionsAsync();

    const background = await Location.getBackgroundPermissionsAsync();

    const servicesEnabled = await Location.hasServicesEnabledAsync();

    const backgroundRunning =
      await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);

    return {
      servicesEnabled,

      foregroundGranted: foreground.granted,

      foregroundStatus: foreground.status,

      foregroundCanAskAgain: foreground.canAskAgain,

      backgroundGranted: background.granted,

      backgroundStatus: background.status,

      backgroundCanAskAgain: background.canAskAgain,

      backgroundRunning,
    };
  } catch (error) {
    console.log("❌ GET TRACKING STATUS ERROR:", error);

    return null;
  }
};

/* =========================================================
   HEARTBEAT / RECOVERY
========================================================= */

export const ensureTrackingAlive = async (isOnline, isOnDelivery = false) => {
  try {
    if (!isOnline) {
      return;
    }

    /* -----------------------------------------
       FOREGROUND
    ----------------------------------------- */

    if (!foregroundSubscription) {
      await startForegroundTracking();
    }

    /* -----------------------------------------
       BACKGROUND
    ----------------------------------------- */

    const background = await Location.getBackgroundPermissionsAsync();

    if (!background.granted) {
      console.log("ℹ️ Background permission still missing");

      return;
    }

    const bgRunning = await isTrackingRunning();

    if (!bgRunning) {
      console.log("🔄 Restarting background tracking...");

      await startTracking(isOnDelivery);
    }
  } catch (error) {
    console.log("❌ HEARTBEAT ERROR:", error);
  }
};
