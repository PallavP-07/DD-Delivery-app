import { Redirect } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import * as SecureStore from "expo-secure-store";

import AppLoader from "../src/components/common/AppLoader";
import FirebaseMessagingService from "../src/service/pushNotificationService";

import { useAuthStore } from "../src/store/authStore";
import { useAgentStore } from "../src/store/agentStore";
import { ensureSessionBootstrap } from "../src/service/sessionBootstrap";
import { fs } from "../src/utils/scale";

export default function Index() {
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const currentScreen = useAuthStore((s) => s.currentScreen);
  const profileFetched = useAuthStore((s) => s.profileFetched);

  const profile = useAgentStore((s) => s.profile);
  const clearAgentData = useAgentStore((s) => s.clearAgentData);

  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  const [bootError, setBootError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const fcmInitializedRef = useRef(false);

  const isTiffinAgent = profile?.personal_info?.delivery_type === "tiffin";

  // Check whether the user has selected a language.
  useEffect(() => {
    let active = true;

    async function checkLanguage() {
      try {
        const language = await SecureStore.getItemAsync("LANGUAGE");

        if (active) {
          setHasLanguage(Boolean(language));
        }
      } catch (error) {
        console.log("Language check error:", error);
      } finally {
        if (active) {
          setLanguageChecked(true);
        }
      }
    }

    checkLanguage();

    return () => {
      active = false;
    };
  }, []);

  // Bootstrap the authenticated session through the shared service.
  useEffect(() => {
    if (!hydrated || !token) return;

    let active = true;

    async function bootstrap() {
      setBootError(null);

      try {
        await ensureSessionBootstrap();

        if (active) {
          setBootError(null);
        }
      } catch (error) {
        if (!active) return;

        const message = String(error?.message || "");

        if (message === "SESSION_EXPIRED" || error?.response?.status === 401) {
          clearAgentData();
          setBootError("SESSION_EXPIRED");
          return;
        }

        console.log("Session bootstrap error:", error);

        setBootError(message || "Unable to initialize your account.");
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, [hydrated, token, retryCount, clearAgentData]);

  // Reset FCM state and clear cached agent data after logout.
  useEffect(() => {
    if (!token) {
      fcmInitializedRef.current = false;
      clearAgentData();
    }
  }, [token, clearAgentData]);

  // Initialize Firebase messaging after bootstrap succeeds.
  useEffect(() => {
    if (
      !token ||
      !profileFetched ||
      !profile ||
      bootError ||
      fcmInitializedRef.current
    ) {
      return;
    }

    let active = true;

    async function initializeFCM() {
      try {
        const ready = await FirebaseMessagingService.init();

        if (!active) return;

        if (ready) {
          fcmInitializedRef.current = true;
          console.log("Firebase messaging initialized.");
        }
      } catch (error) {
        console.log("FCM initialization error:", error);
      }
    }

    initializeFCM();

    return () => {
      active = false;
    };
  }, [token, profileFetched, profile, bootError]);

  // Wait for initial app state and language lookup.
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

  // Allow retry when profile or app-status loading fails.
  if (bootError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Unable to load your account</Text>

        <Text style={styles.errorMessage}>{bootError}</Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => {
            setBootError(null);
            setRetryCount((count) => count + 1);
          }}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  // Bootstrap must finish before deciding where to navigate.
  if (!profileFetched || !profile) {
    return <AppLoader label="Loading account..." />;
  }

  console.log("ROUTING DEBUG:", {
    tokenExists: Boolean(token),
    hydrated,
    profileFetched,
    currentScreen,
    deliveryType: profile?.personal_info?.delivery_type,
    isTiffinAgent,
  });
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

  // Avoid silently granting dashboard access for an unknown status.
  if (currentScreen && !routes[currentScreen]) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>
          Unable to determine account status
        </Text>

        <Text style={styles.errorMessage}>
          Please refresh your account status or contact support.
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => setRetryCount((count) => count + 1)}
        >
          <Text style={styles.retryText}>Refresh Status</Text>
        </Pressable>
      </View>
    );
  }

  return <Redirect href={routes.DASHBOARD} />;
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorTitle: {
    fontSize: fs(18),
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: fs(14),
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#222",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
});
