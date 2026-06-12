import { useAgentStore } from "../store/agentStore";
import { useLocationStore } from "../store/locationStore";

const MIN_TIME = 15000;

let sending = false;
let lastSentTime = 0;

// keep latest location while API call is running
let pendingCoords = null;

export const shouldSendLocation = () => {
  return Date.now() - lastSentTime >= MIN_TIME;
};

const sendLocationToServer = async (coords, source) => {
  const { profile, updateCurrentLocation } = useAgentStore.getState();

  const isOnline = profile?.is_online === 1;

  if (!isOnline) {
    return;
  }

  await updateCurrentLocation({
    latitude: coords.latitude,
    longitude: coords.longitude,
  });

  lastSentTime = Date.now();

  console.log(`📡 ${source.toUpperCase()} LOCATION SENT`);
};

export const syncLocation = async (coords, source = "foreground") => {
  try {
    if (coords?.latitude == null || coords?.longitude == null) {
      return;
    }

    // always update local state
    useLocationStore.getState().setCurrentLocation(coords);

    // throttle
    if (!shouldSendLocation()) {
      return;
    }

    // if already sending, keep latest location
    if (sending) {
      pendingCoords = coords;
      return;
    }

    sending = true;

    try {
      await sendLocationToServer(coords, source);
    } catch (e) {
      console.log(`${source} send error:`, e);
    }

    // send latest queued location if available
    if (pendingCoords) {
      const latest = pendingCoords;

      pendingCoords = null;

      try {
        await sendLocationToServer(latest, "queued");
      } catch (e) {
        console.log("queued send error:", e);
      }
    }
  } catch (e) {
    console.log(`${source} sync error:`, e);
  } finally {
    sending = false;
  }
};
