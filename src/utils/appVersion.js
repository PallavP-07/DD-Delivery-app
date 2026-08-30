import * as Application from "expo-application";
import { Platform } from "react-native";

export function getCurrentAppVersion() {
  return Application.nativeApplicationVersion ?? "0.0.0";
}

export function getCurrentPlatform() {
  return Platform.OS === "android" ? "android" : "ios";
}

export function isVersionGreater(latestVersion, currentVersion) {
  const latest = latestVersion.split(".").map(Number);
  const current = currentVersion.split(".").map(Number);

  const length = Math.max(latest.length, current.length);

  for (let i = 0; i < length; i++) {
    const latestPart = latest[i] || 0;
    const currentPart = current[i] || 0;

    if (latestPart > currentPart) {
      return true;
    }

    if (latestPart < currentPart) {
      return false;
    }
  }

  return false;
}
