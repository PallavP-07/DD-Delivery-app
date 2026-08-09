import React, { useCallback, useEffect, useRef } from "react";
import { StatusBar, StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const AnimatedView = Animated.createAnimatedComponent(View);

function AnimatedCircle({ progress, size }) {
  const animatedStyle = useAnimatedStyle(() => {
    const scale = 0.75 + progress.value * 0.5;
    const opacity = 0.16 - progress.value * 0.11;

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  return (
    <AnimatedView
      pointerEvents="none"
      style={[
        styles.circle,
        animatedStyle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    />
  );
}

export default function GradientSplashScreen({ onFinish }) {
  const { width } = useWindowDimensions();

  const isTablet = width >= 768;

  const finishedRef = useRef(false);
  const finishTimerRef = useRef(null);

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.92);

  const firstCircleProgress = useSharedValue(0);
  const secondCircleProgress = useSharedValue(0);
  const thirdCircleProgress = useSharedValue(0);

  const animationSize = isTablet
    ? Math.min(width * 0.45, 340)
    : Math.min(width * 0.7, 360);

  const circleSize = animationSize * 1.4;

  const finishSplash = useCallback(() => {
    if (finishedRef.current) {
      return;
    }

    finishedRef.current = true;

    opacity.value = withTiming(
      0,
      {
        duration: 400,
        easing: Easing.out(Easing.ease),
      },
      (isFinished) => {
        if (isFinished && onFinish) {
          runOnJS(onFinish)();
        }
      },
    );

    scale.value = withTiming(0.96, {
      duration: 400,
      easing: Easing.out(Easing.ease),
    });
  }, [onFinish, opacity, scale]);

  useEffect(() => {
    // Logo entrance animation
    opacity.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.ease),
    });

    scale.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.exp),
    });

    // First ripple
    firstCircleProgress.value = withRepeat(
      withTiming(1, {
        duration: 2600,
        easing: Easing.out(Easing.ease),
      }),
      -1,
      false,
    );

    // Second ripple
    secondCircleProgress.value = withDelay(
      850,
      withRepeat(
        withTiming(1, {
          duration: 2600,
          easing: Easing.out(Easing.ease),
        }),
        -1,
        false,
      ),
    );

    // Third ripple
    thirdCircleProgress.value = withDelay(
      1700,
      withRepeat(
        withTiming(1, {
          duration: 2600,
          easing: Easing.out(Easing.ease),
        }),
        -1,
        false,
      ),
    );

    // Keep the splash visible for 4 seconds
    finishTimerRef.current = setTimeout(() => {
      finishSplash();
    }, 4000);

    return () => {
      if (finishTimerRef.current) {
        clearTimeout(finishTimerRef.current);
      }

      cancelAnimation(opacity);
      cancelAnimation(scale);
      cancelAnimation(firstCircleProgress);
      cancelAnimation(secondCircleProgress);
      cancelAnimation(thirdCircleProgress);
    };
  }, [
    finishSplash,
    opacity,
    scale,
    firstCircleProgress,
    secondCircleProgress,
    thirdCircleProgress,
  ]);

  const animatedContentStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ scale: scale.value }],
    };
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#73D24A" barStyle="light-content" />
      <LinearGradient
        colors={["#73D24A", "rgb(239, 255, 231)", "#73D24A"]}
        locations={[0, 0.5, 1]}
        style={styles.container}
      >
        {/* Animated Lottie logo */}
        <AnimatedView style={[styles.content, animatedContentStyle]}>
          <LottieView
            source={require("../../../assets/lotti-files/app-logo-new.json")}
            style={{
              width: animationSize,
              height: animationSize,
            }}
            autoPlay
            loop
            speed={0.8}
            resizeMode="contain"
          />
        </AnimatedView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#73D24A",
  },

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  rippleContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  circle: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.45)",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
  },

  content: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
});
