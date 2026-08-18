import { getApp, getApps } from "@react-native-firebase/app";
import {
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
  onTokenRefresh,
  setBackgroundMessageHandler,
  registerDeviceForRemoteMessages,
} from "@react-native-firebase/messaging";

import { PermissionsAndroid, Platform } from "react-native";
import Toast from "react-native-toast-message";
import FCMTokenStorage from "../utils/fcmTokenStorage";

/* =========================================================
   FIREBASE APP
========================================================= */

let firebaseApp = null;
let firebaseMessaging = null;

try {
  const apps = getApps();

  if (apps.length > 0) {
    firebaseApp = getApp();
    firebaseMessaging = getMessaging(firebaseApp);

    console.log("✅ Firebase app initialized");
  } else {
    console.log(
      "❌ No Firebase app found. Check GoogleService-Info.plist / google-services.json",
    );
  }
} catch (error) {
  console.log("❌ Firebase initialization error:", error);
}

/* =========================================================
   BACKGROUND FCM
========================================================= */

if (firebaseMessaging) {
  setBackgroundMessageHandler(firebaseMessaging, async (remoteMessage) => {
    try {
      console.log("📩 Background FCM:", remoteMessage);

      console.log("📌 Notification type:", remoteMessage?.data?.type);

      /*
       * DO NOT show another notification here.
       *
       * When backend sends:
       *
       * notification + data
       *
       * Android/iOS will display the notification automatically
       * while app is background/killed.
       */
    } catch (error) {
      console.log("❌ Background FCM error:", error);
    }
  });
}

/* =========================================================
   SERVICE
========================================================= */

class FirebaseMessagingService {
  /* =========================================================
     CHECK FIREBASE
  ========================================================= */

  isAvailable() {
    if (!firebaseMessaging) {
      console.log("❌ Firebase Messaging is not available");

      return false;
    }

    return true;
  }

  /* =========================================================
     PERMISSION
  ========================================================= */

  async requestUserPermission() {
    try {
      if (!this.isAvailable()) {
        return false;
      }

      console.log("🔔 Requesting notification permission...");

      console.log("Platform:", Platform.OS, Platform.Version);

      /* ================= ANDROID ================= */

      if (Platform.OS === "android" && Number(Platform.Version) >= 33) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        console.log("📊 Android notification permission:", result);

        if (result !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log("❌ Android notification permission denied");

          return false;
        }
      }

      /* ================= IOS ================= */

      if (Platform.OS === "ios") {
        const authStatus = await firebaseMessaging.requestPermission();

        console.log("📊 iOS notification permission:", authStatus);

        const enabled =
          authStatus === 1 || // AUTHORIZED
          authStatus === 2; // PROVISIONAL

        if (!enabled) {
          console.log("❌ iOS notification permission denied");

          return false;
        }

        await registerDeviceForRemoteMessages(firebaseMessaging);

        console.log("✅ iOS remote messages registered");
      }

      console.log("✅ Notification permission granted");

      return true;
    } catch (error) {
      console.log("❌ Permission error:", error);

      return false;
    }
  }

  /* =========================================================
     GET FCM TOKEN
  ========================================================= */

  async getFCMToken() {
    try {
      if (!this.isAvailable()) {
        return null;
      }

      console.log("🔄 Getting FCM token...");

      /* ================= IOS ================= */

      if (Platform.OS === "ios") {
        await registerDeviceForRemoteMessages(firebaseMessaging);
      }

      const token = await getToken(firebaseMessaging);

      if (!token) {
        console.log("❌ No FCM token received");

        return null;
      }

      console.log("🔥 FCM token received");

      /* ================= SAVE TOKEN ================= */

      const storedToken = await FCMTokenStorage.getToken();

      if (storedToken !== token) {
        await FCMTokenStorage.saveToken(token);

        console.log("💾 New FCM token saved");
      } else {
        console.log("ℹ️ FCM token unchanged");
      }

      return token;
    } catch (error) {
      console.log("❌ FCM token error:", error);

      return null;
    }
  }

  /* =========================================================
     FOREGROUND
  ========================================================= */

  subscribeForeground() {
    if (!this.isAvailable()) {
      return () => {};
    }

    return onMessage(firebaseMessaging, async (remoteMessage) => {
      try {
        console.log("📩 Foreground FCM:", remoteMessage);

        const title =
          remoteMessage?.notification?.title ||
          remoteMessage?.data?.title ||
          "Notification";

        const body =
          remoteMessage?.notification?.body || remoteMessage?.data?.body || "";

        Toast.show({
          type: "success",
          text1: title,
          text2: body,
        });

        console.log("📌 Notification type:", remoteMessage?.data?.type);
      } catch (error) {
        console.log("❌ Foreground notification error:", error);
      }
    });
  }

  /* =========================================================
     BACKGROUND NOTIFICATION CLICK
  ========================================================= */

  subscribeNotificationClick() {
    if (!this.isAvailable()) {
      return () => {};
    }

    return onNotificationOpenedApp(firebaseMessaging, async (remoteMessage) => {
      try {
        console.log("📬 Notification opened from background:", remoteMessage);

        const type = remoteMessage?.data?.type;

        console.log("📌 Notification type:", type);

        /*
         * Add navigation here later.
         */
      } catch (error) {
        console.log("❌ Background click error:", error);
      }
    });
  }

  /* =========================================================
     KILLED / QUIT STATE
  ========================================================= */

  async handleInitialNotification() {
    try {
      if (!this.isAvailable()) {
        return;
      }

      const remoteMessage = await getInitialNotification(firebaseMessaging);

      if (!remoteMessage) {
        console.log("ℹ️ App was not opened by notification");

        return;
      }

      console.log("🚀 App opened from killed state:", remoteMessage);

      const type = remoteMessage?.data?.type;

      console.log("📌 Notification type:", type);

      /*
       * Add navigation here later.
       */
    } catch (error) {
      console.log("❌ Initial notification error:", error);
    }
  }

  /* =========================================================
     TOKEN REFRESH
  ========================================================= */

  subscribeTokenRefresh() {
    if (!this.isAvailable()) {
      return () => {};
    }

    return onTokenRefresh(firebaseMessaging, async (token) => {
      try {
        console.log("🔄 FCM token refreshed");

        await FCMTokenStorage.saveToken(token);

        const { updateFcmToken } =
          require("@/store/notificationStore").useNotificationStore.getState();

        await updateFcmToken({
          fcm_token: token,
        });

        console.log("✅ Refreshed token synced");
      } catch (error) {
        console.log("❌ Token refresh sync failed:", error);
      }
    });
  }

  /* =========================================================
     INIT
  ========================================================= */

  async init() {
    try {
      console.log("🚀 FCM Init");

      if (!this.isAvailable()) {
        console.log(
          "❌ FCM initialization skipped because Firebase app is unavailable",
        );

        return;
      }

      this.subscribeForeground();

      this.subscribeNotificationClick();

      this.subscribeTokenRefresh();

      await this.handleInitialNotification();

      console.log("✅ FCM Ready");
    } catch (error) {
      console.log("❌ FCM Init error:", error);
    }
  }
}

export default new FirebaseMessagingService();
