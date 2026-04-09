import { Slot } from "expo-router";
import { View } from "react-native";
import { useEffect, useState, useCallback, useRef } from "react";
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
import { useAuthStore } from "../src/store/authStore";
import * as SecureStore from "expo-secure-store";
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
  const hydrateAuth = useAuthStore((s) => s.hydrate);

  usePendingOrderSound();

  useEffect(() => {
    hydrateAuth?.();
  }, []);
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

  if (!ready) {
    return <GradientSplashScreen />;
  }
  /* ---------------- SPLASH FLOW ---------------- */
  const onGradientFinish = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch {}
    setPhase("app");
  }, []);
  //  usePushNotifications() ;
  if (phase === "boot") {
    // 👇 ALWAYS render something
    return <GradientSplashScreen />;
  }

  if (phase === "gradient") {
    return <GradientSplashScreen onFinish={onGradientFinish} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {!isConnected && <OfflineScreen />}
      <View style={{ flex: 1, backgroundColor: Colors.lightBackground }}>
        <Slot />
        <Toast config={toastConfig} />
      </View>
    </GestureHandlerRootView>
  );
}
