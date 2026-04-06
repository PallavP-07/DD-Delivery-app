import { Redirect, router } from "expo-router";
import { useAuthStore } from "../src/store/authStore";
// import { useOnboardingStore } from "../src/store/onboarding.store";
import AppLoader from "../src/components/common/AppLoader";
import { useEffect, useState } from "react";
// import { connectVendorSocket } from "../src/service/socket";
// import { getBranch } from "../src/utils/storage";
// import { getApp } from "@react-native-firebase/app";
// import FirebaseMessagingService from "../src/service/pushNotificationService";
// import { useNotificationStore } from "../src/store/notificationStore";
// import FCMTokenStorage from "../src/utils/fcmTokenStorage";
import * as SecureStore from "expo-secure-store";
// import {
//   getMessaging,
//   setBackgroundMessageHandler,
// } from "@react-native-firebase/messaging";

// const messaging = getMessaging(getApp());

// // Background/Killed state handler
// setBackgroundMessageHandler(messaging, async (remoteMessage) => {
//   console.log("🌙 Background/Killed notification:", remoteMessage);
// });

export default function Index() {
  const { token, hydrate, fetchAppStatus, currentScreen, hydrated } =
    useAuthStore();
  //   const { updateFcmToken } = useNotificationStore();
  /* ---------------- LANGUAGE ---------------- */
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  useEffect(() => {
    hydrate();
  }, []);
  //   const [fcmInitialized, setFcmInitialized] = useState(false);
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(Boolean(lang));
      setLanguageChecked(true);
    })();
  }, []);
  useEffect(() => {
    if (token) {
      fetchAppStatus();
    }
  }, [token]);

  //   /* connect socket ONLY when both exist */
  //   useEffect(() => {
  //     if (!vendorId || !branchId) return;
  //     connectVendorSocket(String(vendorId), String(branchId));
  //   }, [vendorId, branchId]);

  //   useEffect(() => {
  //     if (!token) return;

  //     const setupFCM = async () => {
  //       console.log("🚀 Setting up FCM after login");
  //       if (fcmInitialized) return; // 👈 move inside

  //       const permission = await FirebaseMessagingService.requestPermission();

  //       if (!permission) {
  //         console.log("❌ Notification permission denied");
  //         return;
  //       }

  //       const fcmToken = await FirebaseMessagingService.getFCMToken();

  //       if (!fcmToken) return;
  //       console.log;
  //       const storedToken = await FCMTokenStorage.getToken();

  //       if (!storedToken || storedToken !== fcmToken) {
  //         await updateFcmToken({ fcm_token: fcmToken });
  //       } else {
  //         // 🔥 ALSO SEND if user just logged in
  //         await updateFcmToken({ fcm_token: fcmToken });
  //       }

  //       FirebaseMessagingService.listenForeground();
  //       FirebaseMessagingService.listenNotificationOpened();
  //       FirebaseMessagingService.listenTokenRefresh();
  //       FirebaseMessagingService.checkInitialNotification();

  //       setFcmInitialized(true); // ✅ prevent re-run
  //     };

  //     setupFCM();
  //   }, [token, fcmInitialized]);
  /* ---------------- HARD GATE ---------------- */
  console.log(token);

  if (!hydrated) {
    return <AppLoader label="Initializing..." />;
  }
  /* ---------------- LANGUAGE FLOW ---------------- */
  if (!languageChecked) {
    return <AppLoader label="Loading preferences..." />;
  }
  // wait until appStatus comes
  if (token && !currentScreen) {
    return <AppLoader label="Syncing your account..." />;
  }
  if (token && !currentScreen && !hydrated) {
    return <AppLoader label="Preparing your app..." />;
  }
  /* ---------------- LANGUAGE FLOW ---------------- */
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  /* ---------------- AUTH FLOW ---------------- */
  if (!token) {
    return <Redirect href="/(auth)" />;
  }

  /* ---------------- APP FLOW (🔥 MAIN LOGIC) ---------------- */
  switch (currentScreen) {
    case "TERMS":
      return <Redirect href="/(common)/term-condition" />;

    case "PREFERRED_LOCATION":
      return <Redirect href="/(common)/location-picker" />;

    case "ONBOARDING":
      return <Redirect href="/(onboard)" />;

    case "UNDER_REVIEW":
      return <Redirect href="/(common)/verification-screen" />;

    case "DASHBOARD":
      return <Redirect href="/(tabs)/orders" />;
    default:
      return <AppLoader label="Loading..." />;
  }
}
