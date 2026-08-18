import { useAgentStore } from "../store/agentStore";
import { useLocationStore } from "../store/locationStore";

const MIN_TIME = 15000;

let sending = false;
let lastSentTime = 0;

/* =========================================================
   CHECK SERVER UPDATE
========================================================= */

export const shouldSendLocation = () => {
  return Date.now() - lastSentTime >= MIN_TIME;
};

/* =========================================================
   SEND LOCATION
========================================================= */

const sendLocationToServer = async (coords, source = "foreground") => {
  try {
    const { profile, updateCurrentLocation } = useAgentStore.getState();

    if (profile?.is_online !== 1) {
      console.log("ℹ️ Rider offline - location not sent");
      return false;
    }

    if (coords?.latitude == null || coords?.longitude == null) {
      return false;
    }

    await updateCurrentLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    lastSentTime = Date.now();

    console.log(`📡 ${source.toUpperCase()} LOCATION SENT`, {
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    return true;
  } catch (error) {
    console.log(`❌ ${source.toUpperCase()} LOCATION SEND ERROR:`, error);

    return false;
  }
};

/* =========================================================
   MAIN LOCATION SYNC
========================================================= */

export const syncLocation = async (coords, source = "foreground") => {
  try {
    if (coords?.latitude == null || coords?.longitude == null) {
      return;
    }

    /* Always update local location */

    useLocationStore.getState().setCurrentLocation(coords);

    /* Rider must be online */

    const profile = useAgentStore.getState().profile;

    if (profile?.is_online !== 1) {
      return;
    }

    /* 15 second throttle */

    if (!shouldSendLocation()) {
      return;
    }

    /* Prevent duplicate API requests */

    if (sending) {
      return;
    }

    sending = true;

    try {
      await sendLocationToServer(coords, source);
    } finally {
      sending = false;
    }
  } catch (error) {
    console.log("❌ LOCATION SYNC ERROR:", error);

    sending = false;
  }
};

/* =========================================================
   RESET
========================================================= */

export const resetLocationSync = () => {
  sending = false;
  lastSentTime = 0;

  console.log("🔄 Location sync reset");
};

/* =========================================================
   DEBUG STATUS
========================================================= */

export const getLocationSyncStatus = () => {
  return {
    sending,
    lastSentTime,
    secondsSinceLastSend:
      lastSentTime > 0 ? Math.floor((Date.now() - lastSentTime) / 1000) : null,
  };
};
