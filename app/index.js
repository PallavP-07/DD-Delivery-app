import { Redirect } from "expo-router";
import { useEffect, useRef, useState } from "react";
import * as SecureStore from "expo-secure-store";

import AppLoader from "../src/components/common/AppLoader";
import FirebaseMessagingService from "../src/service/pushNotificationService";

import { useAuthStore } from "../src/store/authStore";
import { useAgentStore } from "../src/store/agentStore";

export default function Index() {
  const {
    token,
    hydrated,
    currentScreen,
    profileFetched,
    clearAuth, // add this in auth store
    fetchAppStatus,
  } = useAuthStore();

  const {
    profile,
    getProfile,
    clearAgentData, // add this in agent store
  } = useAgentStore();

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  const [bootError, setBootError] = useState(null);

  const fcmInitializedRef = useRef(false);
  const profileRequestedRef = useRef(false);
  const appStatusRequestedRef = useRef(false);

  const isTiffinAgent = profile?.personal_info?.delivery_type === "tiffin";

  const handleSessionExpired = async (reason) => {
    console.log("🚨 Session expired / invalid auth", reason);

    try {
      clearAgentData?.();
      clearAuth?.();
    } catch (e) {
      console.log("Auth reset error:", e);
    } finally {
      fcmInitializedRef.current = false;
      profileRequestedRef.current = false;
      appStatusRequestedRef.current = false;
      setBootError("SESSION_EXPIRED");
    }
  };

  useEffect(() => {
    let mounted = true;

    const checkLanguage = async () => {
      try {
        const lang = await SecureStore.getItemAsync("LANGUAGE");
        if (!mounted) return;
        setHasLanguage(Boolean(lang));
      } catch (e) {
        console.log("Language check error:", e);
      } finally {
        if (mounted) setLanguageChecked(true);
      }
    };

    checkLanguage();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!token || profile || profileRequestedRef.current) return;

    profileRequestedRef.current = true;

    (async () => {
      try {
        await getProfile();
      } catch (e) {
        console.log("Profile error:", e);
        const msg =
          e?.response?.data?.message || e?.message || "Profile fetch failed";

        if (
          String(msg).toLowerCase().includes("session expired") ||
          e?.response?.status === 401
        ) {
          await handleSessionExpired(e);
        } else {
          setBootError(msg);
        }
      } finally {
        profileRequestedRef.current = false;
      }
    })();
  }, [token, profile, getProfile]);

  useEffect(() => {
    if (!token || appStatusRequestedRef.current) return;

    appStatusRequestedRef.current = true;

    (async () => {
      try {
        await fetchAppStatus();
      } catch (e) {
        console.log("App status error:", e);
        const msg =
          e?.response?.data?.message || e?.message || "App status failed";

        if (
          String(msg).toLowerCase().includes("session expired") ||
          e?.response?.status === 401
        ) {
          await handleSessionExpired(e);
        } else {
          setBootError(msg);
        }
      } finally {
        appStatusRequestedRef.current = false;
      }
    })();
  }, [token, fetchAppStatus]);

  useEffect(() => {
    if (!token || !profileFetched || !profile || fcmInitializedRef.current) {
      return;
    }

    let mounted = true;

    const initializeFCM = async () => {
      try {
        console.log("🚀 Initializing FCM...");

        const ready = await FirebaseMessagingService.init();

        if (!mounted) return;

        if (ready) {
          console.log("✅ FCM Ready");
          fcmInitializedRef.current = true;
        } else {
          console.log("⚠️ FCM unavailable");
        }
      } catch (error) {
        console.log("❌ FCM init failed:", error);
      }
    };

    initializeFCM();

    return () => {
      mounted = false;
    };
  }, [token, profileFetched, profile]);
  useEffect(() => {
    if (!token) {
      fcmInitializedRef.current = false;
      profileRequestedRef.current = false;
      appStatusRequestedRef.current = false;
    }
  }, [token]);

  if (!hydrated || !languageChecked) {
    return <AppLoader label="Loading..." />;
  }

  if (!hasLanguage) {
    return <Redirect href="/select-language-screen" />;
  }

  if (bootError === "SESSION_EXPIRED") {
    return <Redirect href="/(auth)/login" />;
  }

  if (!token) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!profileFetched || !profile) {
    return <AppLoader label="Loading profile..." />;
  }

  const routes = {
    TERMS: "/(common)/term-condition",
    PREFERRED_LOCATION: "/(common)/location-picker",
    ONBOARDING: "/(onboard)",
    UNDER_REVIEW: "/(common)/verification-screen",
    DASHBOARD: isTiffinAgent ? "/(tabs-tiffin)/orders" : "/(tabs)/orders",
  };

  if (currentScreen && routes[currentScreen]) {
    return <Redirect href={routes[currentScreen]} />;
  }

  return (
    <Redirect
      href={isTiffinAgent ? "/(tabs-tiffin)/orders" : "/(tabs)/orders"}
    />
  );
}
