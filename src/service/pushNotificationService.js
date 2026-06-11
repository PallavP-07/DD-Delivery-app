import { Platform, PermissionsAndroid } from "react-native";
import messaging from "@react-native-firebase/messaging";
import Toast from "react-native-toast-message";
import FCMTokenStorage from "../utils/fcmTokenStorage";
import { router } from "expo-router";

class FirebaseMessagingService {
  /* ================= PERMISSION ================= */
  async requestUserPermission() {
    try {
      console.log("🔔 Requesting permission...");
      console.log("Platform:", Platform.OS, Platform.Version);

      if (Platform.OS === "android" && Platform.Version >= 33) {
        console.log("📱 Android 13+ detected");

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        console.log("📊 Permission result:", granted);

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log("❌ Permission denied");
          return false;
        }
      }

      const authStatus = await messaging().requestPermission();

      console.log("📊 iOS/Auth status:", authStatus);

      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      return enabled || Platform.OS === "android";
    } catch (e) {
      console.log("❌ Permission error:", e);
      return false;
    }
  }

  /* ================= GET TOKEN ================= */
  async getFCMToken() {
    try {
      console.log("🔄 Getting FCM token...");

      const token = await messaging().getToken();

      if (!token) {
        console.log("❌ No token received");
        return null;
      }

      console.log("🔥 FCM TOKEN:", token);

      const storedToken = await FCMTokenStorage.getToken();

      // ✅ Avoid duplicate backend calls
      if (storedToken !== token) {
        await FCMTokenStorage.saveToken(token);

        try {
          const { updateFcmToken } =
            require("@/store/notificationStore").useNotificationStore.getState();

          await updateFcmToken({ fcm_token: token });

          console.log("✅ Token synced to backend");
        } catch (e) {
          console.log("⚠️ Backend sync failed");
        }
      }

      return token;
    } catch (e) {
      console.log("❌ Token error:", e);
      return null;
    }
  }

  /* ================= FOREGROUND ================= */
  subscribeForeground() {
    return messaging().onMessage(async (remoteMessage) => {
      console.log("📩 Foreground notification:", remoteMessage);

      const type = remoteMessage?.data?.type;

      // 🔥 HANDLE FORCE LOGOUT
      if (type === "FORCE_LOGOUT") {
        console.log("🚨 Force logout triggered via FCM");

        const { logout } =
          require("../store/authStore").useAuthStore.getState();

        await logout();
        router.replace("/(auth)/login");

        Toast.show({
          type: "error",
          text1: remoteMessage?.notification?.title || "Notification",
          text2: remoteMessage?.notification?.body || "",
        });
        return;
      }
      Toast.show({
        type: "success",
        text1: remoteMessage?.notification?.title || "Notification",
        text2: remoteMessage?.notification?.body || "",
      });
    });
  }

  /* ================= BACKGROUND CLICK ================= */
  // subscribeNotificationClick() {
  //   return messaging().onNotificationOpenedApp((remoteMessage) => {
  //     console.log("📬 Opened from background:", remoteMessage);

  //     // 👉 Later: navigate based on data
  //   });
  // }

  subscribeNotificationClick() {
    return messaging().onNotificationOpenedApp(async (remoteMessage) => {
      const type = remoteMessage?.data?.type;

      if (type === "FORCE_LOGOUT") {
        const { logout } =
          require("../store/authStore").useAuthStore.getState();

        await logout();

        const { router } = require("expo-router");

        router.replace("/(auth)/login");
      }
    });
  }
  /* ================= QUIT STATE ================= */
  // async handleInitialNotification() {
  //   const remoteMessage = await messaging().getInitialNotification();

  //   if (remoteMessage) {
  //     console.log("🚀 Opened from quit state:", remoteMessage);

  //     // 👉 Later: deep link navigation
  //   }
  // }

  async handleInitialNotification() {
    const remoteMessage = await messaging().getInitialNotification();

    if (remoteMessage?.data?.type === "FORCE_LOGOUT") {
      const { logout } = require("../store/authStore").useAuthStore.getState();

      await logout();

      const { router } = require("expo-router");

      router.replace("/(auth)/login");
    }
  }

  /* ================= TOKEN REFRESH ================= */
  subscribeTokenRefresh() {
    return messaging().onTokenRefresh(async (token) => {
      console.log("🔄 Token refreshed:", token);

      await FCMTokenStorage.saveToken(token);

      try {
        const { updateFcmToken } =
          require("@/store/notificationStore").useNotificationStore.getState();

        await updateFcmToken({ fcm_token: token });

        console.log("✅ Refreshed token synced");
      } catch (e) {
        console.log("❌ Token refresh sync failed");
      }
    });
  }

  /* ================= INIT ================= */
  async init() {
    console.log("🚀 FCM Init");

    await this.getFCMToken(); // just sync if needed

    this.subscribeForeground();
    this.subscribeNotificationClick();
    this.subscribeTokenRefresh();
    await this.handleInitialNotification();

    console.log("✅ FCM Ready");
  }
}

export default new FirebaseMessagingService();
