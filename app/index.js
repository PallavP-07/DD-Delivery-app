import { Redirect } from "expo-router";
import { useAuthStore } from "../src/store/authStore";
import AppLoader from "../src/components/common/AppLoader";
import { useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
// import FirebaseMessagingService from "../src/service/pushNotificationService";

// import "../src/service/firebaseBackground";

export default function Index() {
  const { token, fetchAppStatus, currentScreen, hydrated, profileFetched } =
    useAuthStore();

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  const [fcmInitialized, setFcmInitialized] = useState(false);
  console.log(token);
  /* ---------------- LANGUAGE CHECK ---------------- */
  useEffect(() => {
    const checkLanguage = async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(Boolean(lang));
      setLanguageChecked(true);
    };

    checkLanguage();
  }, []);

  /* ---------------- FETCH APP STATUS ---------------- */
 useEffect(() => {
  let mounted = true;

  const loadStatus = async () => {
    try {
      if (token && mounted) {
        await fetchAppStatus();
      }
    } catch (e) {
      console.log("App status error:", e);
    }
  };

  loadStatus();

  return () => {
    mounted = false;
  };
}, [token]);

  /* ---------------- FCM SETUP (AFTER LOGIN + READY) ---------------- */
  // useEffect(() => {
  //   FirebaseMessagingService.requestUserPermission();
  // }, []);

  /*---------------- FCM SETUP (ONLY ONCE AFTER LOGIN) ---------------- */
  // useEffect(() => {
  //   if (!token || fcmInitialized) return;

  //   const initFCM = async () => {
  //     try {
  //       console.log("🚀 Initializing FCM...");
  //       await  FirebaseMessagingService.requestUserPermission();
  //       await FirebaseMessagingService.init(); // ✅ ONLY THIS
  //       console.log("✅ FCM Ready");
  //       setFcmInitialized(true);
  //     } catch (e) {
  //       console.log("❌ FCM init failed:", e);
  //     }
  //   };

  //   initFCM();
  // }, [token, fcmInitialized]);
  /* ---------------- LOADING STATES ---------------- */

  useEffect(() => {
    if (!token) {
      setFcmInitialized(false);
    }
  }, [token]);
  // App hydration
  if (!hydrated) {
    return <AppLoader label="Initializing..." />;
  }

  // Language check
  if (!languageChecked) {
    return <AppLoader label="Loading preferences..." />;
  }

  // Wait for backend app state
  if (token && !profileFetched) {
    return <AppLoader label="Syncing your account..." />;
  }

  /* ---------------- LANGUAGE FLOW ---------------- */

  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  /* ---------------- AUTH FLOW ---------------- */
  if (!token) {
    return <Redirect href="/(auth)/login" />;
  }

  /* ---------------- APP FLOW ---------------- */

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
