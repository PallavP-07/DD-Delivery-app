import { getAppVersion } from "../api/agentApi";
import {
  getCurrentAppVersion,
  getCurrentPlatform,
  isVersionGreater,
} from "../utils/appVersion";

export async function checkForAppUpdate() {
  const currentVersion = getCurrentAppVersion();
  const platform = getCurrentPlatform();

  const response = await getAppVersion();
  const result = response.data;

  const versionData = result[0].version_data;

  if (!versionData) {
    throw new Error("Version data not available");
  }

  const platformData = versionData[platform];

  if (!platformData) {
    throw new Error(`Version information not available for ${platform}`);
  }

  const latestVersion = platformData.version;
  const appUrl = platformData.app_url;
  const forceUpdate = platformData.force_update ?? false;
  console.log(forceUpdate);
  const updateAvailable = isVersionGreater(latestVersion, currentVersion);

  console.log("========== APP UPDATE CHECK ==========");
  console.log("Platform       :", platform);
  console.log("Current version:", currentVersion);
  console.log("Latest version :", latestVersion);
  console.log("Update available:", updateAvailable);
  console.log("Force update   :", forceUpdate);
  console.log("App URL        :", appUrl);
  console.log("======================================");

  return {
    updateAvailable,
    forceUpdate: updateAvailable && forceUpdate,
    currentVersion,
    latestVersion,
    appUrl,
  };
}
