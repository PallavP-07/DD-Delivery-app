import React, { useEffect, useRef } from "react";
import { View, StyleSheet } from "react-native";
import Video from "react-native-video";
import * as SecureStore from "expo-secure-store";

export default function VideoSplashScreen({ onFinish }) {
  const finishedRef = useRef(false);

  const finishOnce = async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    // mark app as installed (SAME KEY as _layout.tsx)
    await SecureStore.setItemAsync("APP_INSTALLED", "true");

    onFinish();
  };

  useEffect(() => {
    // SAFETY FALLBACK — same as Flutter (15s)
    const timeout = setTimeout(() => {
      finishOnce();
    }, 15000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.container}>
      <Video
        source={require("../../assets/png/slash_intro_video.mp4")}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
        muted
        repeat={false}
        paused={false}
        controls={false}
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch="obey"
        onEnd={finishOnce}
        onError={finishOnce}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});
