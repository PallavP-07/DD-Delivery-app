import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  useWindowDimensions,
  View,
  Text,
  StatusBar,
  Image,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from "react-native-reanimated";

import { moderateScale as ms } from "react-native-size-matters";

import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "../../theme";

const AnimatedView = Animated.createAnimatedComponent(View);

export default function GradientSplashScreen({ onFinish }) {
  const finishedRef = useRef(false);

  const { width } = useWindowDimensions();

  const isTablet = width >= 768;

  /* ---------- ANIMATION ---------- */

  const opacity = useSharedValue(0);

  const scale = useSharedValue(0.9);

  /* ---------- LOGO SIZE ---------- */

  const logoSize = isTablet
    ? Math.min(width * 0.45, 340)
    : Math.min(width * 0.6, 460);

  /* ---------- START ---------- */

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.ease),
    });

    scale.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.exp),
    });

    /* ---------- FINISH FLOW ---------- */

    const timeout = setTimeout(() => {
      opacity.value = withTiming(
        0,
        {
          duration: 400,
        },
        (finished) => {
          if (finished && onFinish && !finishedRef.current) {
            finishedRef.current = true;

            runOnJS(onFinish)();
          }
        },
      );

      scale.value = withTiming(0.96, {
        duration: 400,
      });
    }, 1400);

    return () => clearTimeout(timeout);
  }, []);

  /* ---------- ANIMATED STYLE ---------- */

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,

      transform: [
        {
          scale: scale.value,
        },
      ],
    };
  });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor="#73d24a" barStyle="light-content" />

      <LinearGradient
        colors={["#73d24a", "rgb(239, 255, 231)", "#ffffff"]}
        locations={[0, 0.5, 1]}
        style={styles.container}
      >
        <AnimatedView style={[styles.content, animatedStyle]}>
          {/* ---------- LOGO ---------- */}

          <Image
            source={require("../../../assets/png/dd-logo-s.png")}
            style={{
              width: logoSize,
              height: logoSize,
            }}
            contentFit="contain"
            transition={0}
            cachePolicy="memory-disk"
          />
        </AnimatedView>
      </LinearGradient>
    </SafeAreaView>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#73d24a",
  },

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    alignItems: "center",
    justifyContent: "center",
  },
});
