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
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  //   const { updateFcmToken } = useNotificationStore();
  /* ---------------- LANGUAGE ---------------- */
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, []);
  //   const [branchId, setBranchId] = (useState < number) | (null > null);
  //   const [fcmInitialized, setFcmInitialized] = useState(false);
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(Boolean(lang));
      setLanguageChecked(true);
    })();
  }, []);
  console.log(user);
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
  if (!languageChecked) {
    return <AppLoader label="Loading preferences..." />;
  }

  //   if (!isAuthReady()) {
  //     return (
  //       <AppLoader
  //         label={
  //           profileLoading ? "Getting your profile..." : "Preparing your app..."
  //         }
  //       />
  //     );
  //   }

  /* ---------------- LANGUAGE FLOW ---------------- */
  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  /* ---------------- AUTH FLOW ---------------- */
  if (!token) {
    return <Redirect href="/(auth)" />;
  }
  if (token) {
    return <Redirect href=" /(onboard)" />;
  }
  //   /* ---------------- TERMS ---------------- */
  //   if (!user || user.terms_accepted === 0) {
  //     return <Redirect href="/(auth)/term-condition" />;
  //   }

  //   /* ---------------- ONBOARDING DONE ---------------- */
  //   if (user.onboarding_completed === 1) {
  //     if (user.isAdminVerified === 0) {
  //       return <Redirect href="/(verifications)/verify-vendor" />;
  //     }
  //     return <Redirect href="/(branch)" />;
  //   }

  //   /* ---------------- ONBOARDING IN PROGRESS ---------------- */
  //   if (
  //     token &&
  //     user?.onboarding_completed === 0 &&
  //     (workingModeLoading || selectedWorkingModeLoading)
  //   ) {
  //     return <AppLoader label="Preparing onboarding..." />;
  //   }

  //   if (!selectedWorkingMode || selectedWorkingMode.length === 0) {
  //     return <Redirect href="/(onboarding)/onboardStep1" />;
  //   }

  //   return <Redirect href="/(onboarding)/onboardStep2" />;
  // }
}
