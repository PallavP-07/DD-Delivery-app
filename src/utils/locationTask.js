import * as TaskManager from "expo-task-manager";

import { syncLocation } from "../service/locationSync";

export const LOCATION_TASK = "delivery-background-location";

/* =========================================================
   BACKGROUND LOCATION TASK

   Responsibilities:
   1. Receive background GPS updates
   2. Take the newest location
   3. Pass it to locationSync
   4. Nothing else
========================================================= */

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  try {
    /* -----------------------------------------
         TASK ERROR
      ----------------------------------------- */

    if (error) {
      console.warn("BACKGROUND LOCATION TASK ERROR", {
        message: error.message,
      });

      return;
    }

    /* -----------------------------------------
         VALIDATE DATA
      ----------------------------------------- */

    if (!data) {
      console.log("⚠️ Background task received no data");

      return;
    }

    const locations = data?.locations;

    if (!Array.isArray(locations) || !locations.length) {
      return;
    }

    /* -----------------------------------------
         ALWAYS USE LATEST LOCATION
      ----------------------------------------- */

    const latestLocation = locations[locations.length - 1];

    const coords = latestLocation?.coords;

    if (!coords || coords.latitude == null || coords.longitude == null) {
      console.log("⚠️ Invalid background coordinates");

      return;
    }

    await syncLocation(coords, "background");
  } catch (error) {
    console.warn("LOCATION TASK EXCEPTION", {
      status: error?.response?.status,
    });
  }
});
