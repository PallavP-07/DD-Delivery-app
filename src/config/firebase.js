import { initializeApp, getApps, getApp } from "@react-native-firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAPPWkoxYGKIb6UihzukJbH1tvrVPL1gI4",
  appId: "YOUR_APP_ID",
  projectId: "YOUR_PROJECT_ID",
  messagingSenderId: "YOUR_SENDER_ID",
};

export const initFirebase = () => {
  if (getApps().length === 0) {
    initializeApp(firebaseConfig);
    console.log("🔥 Firebase initialized");
  } else {
    getApp();
  }
};
