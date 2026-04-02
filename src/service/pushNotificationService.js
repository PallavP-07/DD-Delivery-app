import { Platform, PermissionsAndroid } from "react-native";
import { getApp } from "@react-native-firebase/app";
import FCMTokenStorage from "../utils/fcmTokenStorage";
import {
  getMessaging,
  requestPermission,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
  onTokenRefresh,
  AuthorizationStatus,
  registerDeviceForRemoteMessages,
  isDeviceRegisteredForRemoteMessages,
} from "@react-native-firebase/messaging";
import Toast from "react-native-toast-message";

class FirebaseMessagingService {
  constructor() {
    this.messaging = getMessaging(getApp());
  }

  /* ---------------- REQUEST PERMISSION ---------------- */
  async requestPermission() {
    try {
      if (Platform.OS === "android" && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log("❌ Android notification permission denied");
          return false;
        }
      }

      // iOS permission
      const authStatus = await requestPermission(this.messaging);
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

      const isRegistered = await isDeviceRegisteredForRemoteMessages(
        this.messaging,
      );

      if (!isRegistered) {
        await registerDeviceForRemoteMessages(this.messaging);
        console.log("📲 Device registered for remote messages");
      }

      console.log("✅ FCM permission granted");
      return enabled || Platform.OS === "android";
    } catch (error) {
      console.error("❌ FCM permission error:", error);
      return false;
    }
  }

  /* ---------------- GET FCM TOKEN ---------------- */
  async getFCMToken() {
    try {
      this.messaging.setAutoInitEnabled(true);

      console.log("🔄 Fetching FCM token...");

      const token = await getToken(this.messaging);

      if (token) {
        await FCMTokenStorage.saveToken(token);
        console.log("📦 FCM token stored");
      }

      return token;
    } catch (error) {
      console.error("❌ FCM Token error:", error);
      return null;
    }
  }

  /* ---------------- FOREGROUND ---------------- */
  listenForeground() {
    return onMessage(this.messaging, async (remoteMessage) => {
      console.log(
        "📩 Foreground message:",
        JSON.stringify(remoteMessage.notification, null, 2),
      );

      Toast.show({
        text1: remoteMessage.notification?.title,
        text2: remoteMessage.notification?.body,
      });
    });
  }

  /* ---------------- BACKGROUND OPEN ---------------- */
  listenNotificationOpened() {
    return onNotificationOpenedApp(this.messaging, (remoteMessage) => {
      console.log(
        "📬 Opened from background:",
        JSON.stringify(remoteMessage, null, 2),
      );
    });
  }

  /* ---------------- QUIT STATE ---------------- */
  async checkInitialNotification() {
    try {
      const remoteMessage = await getInitialNotification(this.messaging);

      if (remoteMessage) {
        console.log(
          "🚀 Opened from quit state:",
          JSON.stringify(remoteMessage, null, 2),
        );
      }
    } catch (e) {
      console.log("❌ Initial notification error");
    }
  }

  /* ---------------- TOKEN REFRESH ---------------- */
  listenTokenRefresh() {
    return onTokenRefresh(this.messaging, async (token) => {
      console.log("🔄 FCM Token refreshed:", token);

      await FCMTokenStorage.saveToken(token);

      try {
        const { updateFcmToken } =
          require("@/store/notificationStore").useNotificationStore.getState();

        await updateFcmToken({ fcm_token: token });
      } catch (e) {
        console.log("❌ Failed to update token to backend");
      }
    });
  }
}

export default new FirebaseMessagingService();
