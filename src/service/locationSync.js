import { useAgentStore } from "../store/agentStore";
import { useLocationStore } from "../store/locationStore";

const MIN_TIME = 15000;

let sending = false;
let lastSentTime = 0;

export const shouldSendLocation = () => {
  return Date.now() - lastSentTime > MIN_TIME;
};

export const syncLocation = async (coords, source = "foreground") => {
  try {
    if (coords?.latitude == null || coords?.longitude == null) {
      return;
    }

    useLocationStore.getState().setCurrentLocation(coords);

    const { profile, updateCurrentLocation } = useAgentStore.getState();

    const isOnline = profile?.is_online === 1;

    console.log("STORE ONLINE:", isOnline);

    if (!isOnline) {
      return;
    }

    if (!shouldSendLocation()) {
      return;
    }

    if (sending) {
      return;
    }

    sending = true;

    await updateCurrentLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    lastSentTime = Date.now();

    console.log(`📡 ${source.toUpperCase()} LOCATION SENT`);
  } catch (e) {
    console.log(`${source} sync error:`, e);
  } finally {
    sending = false;
  }
};
