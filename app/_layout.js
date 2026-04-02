import { Slot } from "expo-router";
import { InteractionManager, View } from "react-native";
import { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import Toast from "react-native-toast-message";
import { initI18n } from "../src/i18n";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import GradientSplashScreen from "../src/components/layout/gradientSplashScreen";
import OfflineScreen from "../src/components/layout/OfflineScreen";
import { toastConfig } from "../src/components/toast/toastConfig";
import { Colors } from "../src/theme";
import { usePendingOrderSound } from "../src/hooks/usePendingOrderSound";
import { Redirect, router } from "expo-router";
import { useAuthStore } from "../src/store/authStore";
import AppLoader from "../src/components/common/AppLoader";
import * as SecureStore from "expo-secure-store";
// import { getApp } from "@react-native-firebase/app";
// import FirebaseMessagingService from "../src/service/pushNotificationService";
// import { useNotificationStore } from "../src/store/notificationStore";
// import FCMTokenStorage from "../src/utils/fcmTokenStorage";
// import {
//   getMessaging,
//   setBackgroundMessageHandler,
// } from "@react-native-firebase/messaging";

// const messaging = getMessaging(getApp());

// setBackgroundMessageHandler(messaging, async (remoteMessage) => {
//   console.log("🌙 Background/Killed notification:", remoteMessage);
// });

import * as SplashScreen from "expo-splash-screen";
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const [isConnected, setIsConnected] = useState(true);
  const [ready, setReady] = useState(false);
  const [phase, setPhase] = useState("boot");
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);
  // const { updateFcmToken } = useNotificationStore();
  /* ---------------- LANGUAGE ---------------- */
  const [languageChecked, setLanguageChecked] = useState(false);
  const [hasLanguage, setHasLanguage] = useState(false);
  // const [fcmInitialized, setFcmInitialized] = useState(false);
  useEffect(() => {
    (async () => {
      const lang = await SecureStore.getItemAsync("LANGUAGE");
      setHasLanguage(lang);
      setLanguageChecked(true);
    })();
  }, []);

  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const { token, user, profileLoading, isAuthReady } = useAuthStore();
  usePendingOrderSound();

  useEffect(() => {
    hydrateAuth();
  }, []);
  useEffect(() => {
    if (phase !== "boot") {
      InteractionManager.runAfterInteractions(() => {
        SplashScreen.hideAsync().catch(() => {});
      });
    }
  }, [phase]);

  // useEffect(() => {
  //   if (!token) return;

  //   const setupFCM = async () => {
  //     console.log("🚀 Setting up FCM after login");
  //     if (fcmInitialized) return; // 👈 move inside

  //     const permission = await FirebaseMessagingService.requestPermission();

  //     if (!permission) {
  //       console.log("❌ Notification permission denied");
  //       return;
  //     }

  //     const fcmToken = await FirebaseMessagingService.getFCMToken();

  //     if (!fcmToken) return;
  //     console.log;
  //     const storedToken = await FCMTokenStorage.getToken();

  //     if (!storedToken || storedToken !== fcmToken) {
  //       // await updateFcmToken({ fcm_token: fcmToken });
  //     } else {
  //       // 🔥 ALSO SEND if user just logged in
  //       // await updateFcmToken({ fcm_token: fcmToken });
  //     }

  //     FirebaseMessagingService.listenForeground();
  //     FirebaseMessagingService.listenNotificationOpened();
  //     FirebaseMessagingService.listenTokenRefresh();
  //     FirebaseMessagingService.checkInitialNotification();

  //     setFcmInitialized(true); // ✅ prevent re-run
  //   };

  //   setupFCM();
  // }, [token, fcmInitialized]);
  /* ---------------- NETWORK ---------------- */
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });
    return unsub;
  }, []);

  /* ---------------- BOOTSTRAP ---------------- */
  useEffect(() => {
    if (!fontsLoaded) return;
    (async () => {
      const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");
      setShouldPlayVideo(!firstLaunch);
      if (!firstLaunch) {
        await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
      }
      setPhase("gradient");
    })();
  }, [fontsLoaded]);
  //language translation function call here
  useEffect(() => {
    initI18n().then(() => setReady(true));
  }, []);

  if (!ready) return null;

  //  usePushNotifications() ;
  let content = null;

  if (phase === "boot") {
    content = <GradientSplashScreen />;
  } else if (phase === "gradient") {
    content = <GradientSplashScreen onFinish={onGradientFinish} />;
  } else if (!languageChecked) {
    content = <AppLoader label="Loading preferences..." />;
  } else if (!isAuthReady) {
    content = (
      <AppLoader
        label={
          profileLoading ? "Getting your profile..." : "Preparing your app..."
        }
      />
    );
  } else if (!hasLanguage) {
    content = <Redirect href="/(common)/select-language-screen" />;
  } else if (!token) {
    content = <Redirect href="/(auth)" />;
  } else if (!user || user.terms_accepted === 0) {
    content = <Redirect href="/(auth)/termCondition" />;
  } else if (user.onboarding_completed === 1) {
    if (user.isAdminVerified === 0) {
      content = <Redirect href="/(verifications)/verify-vendor" />;
    } else {
      content = <Redirect href="/(branch)" />;
    }
  } else if (!selectedWorkingMode || selectedWorkingMode.length === 0) {
    content = <Redirect href="/(onboarding)/onboardStep1" />;
  } else {
    content = <Redirect href="/(onboarding)/onboardStep2" />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {!isConnected && <OfflineScreen />}
      <View style={{ flex: 1, backgroundColor: Colors.primary }}>
        <Slot />
        <Toast config={toastConfig} />
      </View>
    </GestureHandlerRootView>
  );
}
