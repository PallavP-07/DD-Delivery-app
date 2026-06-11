import { Redirect } from "expo-router";
import AppLoader from "../src/components/common/AppLoader";
import { use, useEffect, useRef, useState } from "react";
import * as SecureStore from "expo-secure-store";
// import FirebaseMessagingService from "../src/service/pushNotificationService";

// import "../src/service/firebaseBackground";
import { useAuthStore } from "../src/store/authStore";
import { useAgentStore } from "../src/store/agentStore";

export default function Index() {
  const {
    token,
    fetchAppStatus,
    currentScreen,
    hydrated,
    profileFetched,
    deliveryType,
  } = useAuthStore();
  const { profile, getProfile } = useAgentStore();

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);

  const isTiffinAgent = profile?.personal_info?.delivery_type === "tiffin";

  const fcmInitializedRef = useRef(false);

  /* ---------------- LANGUAGE CHECK ---------------- */
  useEffect(() => {
    let mounted = true;

    const checkLanguage = async () => {
      try {
        const lang = await SecureStore.getItemAsync("LANGUAGE");

        if (mounted) {
          setHasLanguage(Boolean(lang));
          setLanguageChecked(true);
        }
      } catch (e) {
        console.log("Language check error:", e);
        setLanguageChecked(true);
      }
    };

    checkLanguage();

    return () => {
      mounted = false;
    };
  }, []);

  /* ---------------- FETCH APP STATUS ---------------- */
  useEffect(() => {
    if (!token) return;

    let mounted = true;

    const loadStatus = async () => {
      try {
        await fetchAppStatus();
      } catch (e) {
        console.log("App status error:", e);
      }
    };

    if (mounted) loadStatus();

    return () => {
      mounted = false;
    };
  }, [token, fetchAppStatus]);

  /* ---------------- FCM INIT (ONLY AFTER LOGIN + PROFILE READY) ---------------- */
  // useEffect(() => {
  //   if (!token || !profileFetched || fcmInitializedRef.current) return;

  //   const initFCM = async () => {
  //     try {
  //       console.log("🚀 Initializing FCM...");

  //       await FirebaseMessagingService.requestUserPermission();
  //       await FirebaseMessagingService.init();

  //       console.log("✅ FCM Ready");

  //       fcmInitializedRef.current = true;
  //     } catch (e) {
  //       console.log("❌ FCM init failed:", e);
  //     }
  //   };

  //   initFCM();
  // }, [token, profileFetched]);

  /* ---------------- RESET FCM ON LOGOUT ---------------- */
  useEffect(() => {
    if (!token) {
      fcmInitializedRef.current = false;
    }
  }, [token]);
  useEffect(() => {
    if (token && !profile) {
      getProfile();
    }
  }, [token, profile, getProfile]);

  if (token && !profile) {
    return <AppLoader label="Loading profile..." />;
  }
  /* ---------------- GLOBAL LOADING ---------------- */
  if (!hydrated || !languageChecked || (token && !profileFetched)) {
    return <AppLoader label="Loading..." />;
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
  const routes = {
    TERMS: "/(common)/term-condition",
    PREFERRED_LOCATION: "/(common)/location-picker",
    ONBOARDING: "/(onboard)",
    UNDER_REVIEW: "/(common)/verification-screen",
    DASHBOARD: isTiffinAgent ? "/(tabs-tiffin)/orders" : "/(tabs)/orders",
  };

  if (routes[currentScreen]) {
    return <Redirect href={routes[currentScreen]} />;
  }

  return <AppLoader label="Preparing your app..." />;
}
