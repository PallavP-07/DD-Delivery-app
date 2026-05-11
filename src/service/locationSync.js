import { useAgentStore } from "../store/agentStore";
import { useLocationStore } from "../store/locationStore";

const MIN_TIME = 10000;
const MIN_DISTANCE = 0.0001;

let lastSent = {
  time: 0,
  latitude: null,
  longitude: null,
};

export const shouldSendLocation =
  (coords) => {

    const now = Date.now();

    const timePassed =
      now - lastSent.time > MIN_TIME;

    const moved =
      lastSent.latitude === null ||

      Math.abs(
        coords.latitude -
          lastSent.latitude
      ) > MIN_DISTANCE ||

      Math.abs(
        coords.longitude -
          lastSent.longitude
      ) > MIN_DISTANCE;

    return timePassed && moved;
  };

export const syncLocation =
  async (
    coords,
    source = "foreground"
  ) => {

    try {

      if (
        !coords?.latitude ||
        !coords?.longitude
      ) {
        return;
      }

      // zustand update
      useLocationStore
        .getState()
        .setCurrentLocation(coords);

      console.log(
        `📍 ${source.toUpperCase()} LOCATION:`,
        coords
      );

      const {
        is_online,
        updateCurrentLocation,
      } =
        useAgentStore.getState();

      // only send if online
      if (!is_online) {
        return;
      }

      // throttle
      if (!shouldSendLocation(coords)) {
        return;
      }

      lastSent = {
        time: Date.now(),
        latitude: coords.latitude,
        longitude: coords.longitude,
      };

      // backend API
      await updateCurrentLocation({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });

      console.log(
        `📡 ${source.toUpperCase()} LOCATION SENT`
      );

    } catch (e) {

      console.log(
        `${source} sync error:`,
        e
      );
    }
  };