import AsyncStorage from "@react-native-async-storage/async-storage";

const FCM_TOKEN_KEY = "FCM_DEVICE_TOKEN";

class FCMTokenStorage {
  async saveToken(token) {
    try {
      await AsyncStorage.setItem(FCM_TOKEN_KEY, token);
      console.log("✅ FCM token saved locally");
    } catch (error) {
      console.error("❌ Error saving FCM token:", error);
    }
  }

  async getToken() {
    try {
      return await AsyncStorage.getItem(FCM_TOKEN_KEY);
    } catch (error) {
      console.error("❌ Error getting FCM token:", error);
      return null;
    }
  }

  async removeToken() {
    try {
      await AsyncStorage.removeItem(FCM_TOKEN_KEY);
      console.log("🗑 FCM token removed from storage");
    } catch (error) {
      console.error("❌ Error removing FCM token:", error);
    }
  }
}

export default new FCMTokenStorage();
