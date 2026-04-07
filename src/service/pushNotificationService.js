import { Platform, PermissionsAndroid } from "react-native";
import messaging from "@react-native-firebase/messaging";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FCM_TOKEN_KEY = "FCM_DEVICE_TOKEN";

class FirebaseMessagingService {
  /* ---------------- REQUEST PERMISSION ---------------- */
  async requestPermission() {
    try {
      if (Platform.OS === "android" && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log("❌ Android permission denied");
          return false;
        }
      }

      const authStatus = await messaging().requestPermission();

      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      console.log("✅ Permission:", enabled);
      return enabled || Platform.OS === "android";
    } catch (e) {
      console.log("❌ Permission error", e);
      return false;
    }
  }

  /* ---------------- GET TOKEN ---------------- */
  async getToken() {
    try {
      const token = await messaging().getToken();

      if (token) {
        await AsyncStorage.setItem(FCM_TOKEN_KEY, token);
        console.log("📲 FCM TOKEN:", token);
      }

      return token;
    } catch (e) {
      console.log("❌ Token error", e);
      return null;
    }
  }

  /* ---------------- FOREGROUND ---------------- */
  listenForeground() {
    return messaging().onMessage(async (remoteMessage) => {
      console.log("📩 Foreground message:", remoteMessage);
    });
  }

  /* ---------------- BACKGROUND OPEN ---------------- */
  listenNotificationOpened() {
    return messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log("📬 Opened from background:", remoteMessage);
    });
  }

  /* ---------------- QUIT STATE ---------------- */
  async checkInitialNotification() {
    const remoteMessage = await messaging().getInitialNotification();

    if (remoteMessage) {
      console.log("🚀 Opened from quit state:", remoteMessage);
    }
  }

  /* ---------------- TOKEN REFRESH ---------------- */
  listenTokenRefresh() {
    return messaging().onTokenRefresh(async (token) => {
      console.log("🔄 Token refreshed:", token);
      await AsyncStorage.setItem(FCM_TOKEN_KEY, token);
    });
  }
}

export default new FirebaseMessagingService();
