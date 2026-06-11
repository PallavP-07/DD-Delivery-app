import * as TaskManager from "expo-task-manager";

import { syncLocation } from "../service/locationSync";

export const LOCATION_TASK =
  "delivery-background-location";

TaskManager.defineTask(
  LOCATION_TASK,
  async ({ data, error }) => {

    if (error) {

      console.log(
        "TASK ERROR:",
        error
      );

      return;
    }

    try {

      const { locations } = data;

      if (!locations?.length) {
        return;
      }

      // latest location
      const location =
        locations[
          locations.length - 1
        ];

      const coords =
        location.coords;

      await syncLocation(
        coords,
        "background"
      );

    } catch (e) {

      console.log(
        "LOCATION TASK ERROR:",
        e
      );
    }
  }
);