import { ENV } from "../constants/env";

const GOOGLE_API_KEY = ENV.MAP_API_KEY;

export const getDistanceAndTime = async (origin, destination) => {
  try {
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin.lat},${origin.lng}&destinations=${destination.lat},${destination.lng}&mode=driving&key=${GOOGLE_API_KEY}`;

    const res = await fetch(url);
    const data = await res.json();

    const element = data.rows[0].elements[0];

    return {
      distanceText: element.distance.text, // "2.4 km"
      durationText: element.duration.text, // "8 mins"
      distanceValue: element.distance.value, // meters
      durationValue: element.duration.value, // seconds
    };
  } catch (err) {
    console.log("❌ Distance API error:", err);
    return null;
  }
};
