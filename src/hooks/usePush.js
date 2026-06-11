import { useEffect, useRef } from "react";
import {
  requestUserPermission,
  getFcmToken,
  listenForegroundMessages,
} from "@/service/pushNotification/pushService";

export function usePushNotifications() {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    async function init() {
      await requestUserPermission();
      await getFcmToken();
    }

    init();

    const unsubscribe = listenForegroundMessages();

    return unsubscribe;
  }, []);
}
