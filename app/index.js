import { Redirect } from "expo-router";
import { useAuthStore } from "../src/store/authStore";
import AppLoader from "../src/components/common/AppLoader";
import { useEffect, useState } from "react";
// import FirebaseMessagingService from "../src/service/pushNotificationService";
// import { registerBackgroundHandler } from "../src/config/firebaseBackground";
import * as SecureStore from "expo-secure-store";
export default function Index() {
  const { token, fetchAppStatus, currentScreen, hydrated, profileFetched } =
    useAuthStore();
  console.log(token);
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  const [fcmInitialized, setFcmInitialized] = useState(false);

  /* ---------------- LANGUAGE CHECK ---------------- */
  useEffect(() => {
    const checkLanguage = async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(Boolean(lang));
      setLanguageChecked(true);
    };

    checkLanguage();
  }, []);
  // useEffect(() => {
  //   registerBackgroundHandler();
  // }, []);
  /* ---------------- FETCH APP STATUS ---------------- */
  useEffect(() => {
    if (token) {
      fetchAppStatus();
    }
  }, [token]);

  /* ---------------- FCM SETUP (AFTER LOGIN + READY) ---------------- */

  // useEffect(() => {
  //   if (!token || !profileFetched || fcmInitialized) return;

  //   const setupFCM = async () => {
  //     console.log("🚀 Initializing FCM...");

  //     const permission = await FirebaseMessagingService.requestPermission();
  //     if (!permission) return;

  //     const fcmToken = await FirebaseMessagingService.getToken();
  //     console.log("📲 TOKEN:", fcmToken);

  //     FirebaseMessagingService.listenForeground();
  //     FirebaseMessagingService.listenNotificationOpened();
  //     FirebaseMessagingService.listenTokenRefresh();
  //     FirebaseMessagingService.checkInitialNotification();

  //     setFcmInitialized(true);
  //   };

  //   setupFCM();
  // }, [token, profileFetched]);

  /* ---------------- LOADING STATES ---------------- */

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
  console.log(token);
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
