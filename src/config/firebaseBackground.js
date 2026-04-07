// src/config/firebaseBackground.js

import messaging from "@react-native-firebase/messaging";

export const registerBackgroundHandler = () => {
  try {
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log("🌙 Background message:", remoteMessage);
    });
  } catch (e) {
    console.log("⚠️ Firebase not ready yet (background handler)");
  }
};
