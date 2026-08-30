import { useCallback, useEffect, useState } from "react";
import { checkForAppUpdate } from "../service/app.service";

export function useAppUpdate() {
  const [updateInfo, setUpdateInfo] = useState(null);

  const [checking, setChecking] = useState(true);

  const checkUpdate = useCallback(async () => {
    try {
      setChecking(true);

      const result = await checkForAppUpdate();

      if (result.updateAvailable) {
        setUpdateInfo(result);
      } else {
        setUpdateInfo(null);
      }
    } catch (error) {
      console.log("App update check failed:", error);
      setUpdateInfo(null);
    } finally {
      setChecking(false);
    }
  }, []);

  const closeUpdate = useCallback(() => {
    setUpdateInfo(null);
  }, []);

  useEffect(() => {
    checkUpdate();
  }, [checkUpdate]);

  return {
    updateInfo,
    checking,
    checkUpdate,
    closeUpdate,
  };
}
