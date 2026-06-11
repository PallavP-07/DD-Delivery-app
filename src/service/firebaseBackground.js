import messaging from "@react-native-firebase/messaging";

/* 🔥 Background / killed state handler */
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("🌙 Background notification:", remoteMessage);
});
