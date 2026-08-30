import { Slot } from "expo-router";
import { View } from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import Toast from "react-native-toast-message";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as SplashScreen from "expo-splash-screen";
import * as SecureStore from "expo-secure-store";
import { enableFreeze, enableScreens } from "react-native-screens";
import { initI18n } from "../src/i18n";
import GradientSplashScreen from "../src/components/layout/gradientSplashScreen";
import OfflineScreen from "../src/components/layout/OfflineScreen";
import { toastConfig } from "../src/components/toast/toastConfig";
import { Colors } from "../src/theme";
import { usePendingOrderSound } from "../src/hooks/usePendingOrderSound";
import { useAuthStore } from "../src/store/authStore";
import "../src/utils/locationTask";
import TrackingManager from "../src/service/trackingService";
import { useAppUpdate } from "../src/hooks/useAppUpdate";
import AppUpdateModal from "../src/components/common/AppUpdateModal";

/* ---------- PERFORMANCE ---------- */

enableScreens(true);
enableFreeze(true);

/* ---------- KEEP NATIVE SPLASH ---------- */

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const { updateInfo, closeUpdate } = useAppUpdate();
  const [isConnected, setIsConnected] = useState(true);

  const [appReady, setAppReady] = useState(false);

  const [showCustomSplash, setShowCustomSplash] = useState(true);

  /* ---------- FONTS ---------- */

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  /* ---------- SOUND ---------- */

  usePendingOrderSound();

  /* ---------- NETWORK ---------- */

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsConnected(Boolean(state.isConnected));
    });

    return unsub;
  }, []);

  /* ---------- APP BOOT ---------- */

  useEffect(() => {
    const prepare = async () => {
      try {
        if (!fontsLoaded) return;

        await hydrateAuth?.();

        await initI18n();

        const firstLaunch = await SecureStore.getItemAsync("FIRST_LAUNCH");

        if (!firstLaunch) {
          await SecureStore.setItemAsync("FIRST_LAUNCH", "DONE");
        }

        /* HIDE EXPO SPLASH IMMEDIATELY */
        setAppReady(true);

        setTimeout(async () => {
          await SplashScreen.hideAsync();
        }, 50);
      } catch (e) {
        console.log(e);
      }
    };

    prepare();
  }, [fontsLoaded]);

  /* ---------- WAIT ---------- */

  if (!appReady) {
    return null;
  }

  /* ---------- CUSTOM SPLASH ---------- */

  if (showCustomSplash) {
    return <GradientSplashScreen onFinish={() => setShowCustomSplash(false)} />;
  }

  /* ---------- APP ---------- */

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {!isConnected && <OfflineScreen />}
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.lightBackground,
        }}
      >
        <TrackingManager />
        <Slot />
        <Toast config={toastConfig} />
        {updateInfo && (
          <AppUpdateModal
            visible={true}
            forceUpdate={updateInfo.forceUpdate}
            appUrl={updateInfo.appUrl}
            onClose={closeUpdate}
          />
        )}
      </View>
    </GestureHandlerRootView>
  );
}
