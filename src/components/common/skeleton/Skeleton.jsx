// src/components/common/skeleton/Skeleton.jsx

import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions } from "react-native";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

import { LinearGradient } from "expo-linear-gradient";

const SCREEN_WIDTH = Dimensions.get("window").width;

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

const Skeleton = ({
  width = "100%",
  height = 20,
  borderRadius = 8,
  style,
  shimmer = true,
  circle = false,
  baseColor = "#E5E7EB",
  highlightColor = "#F8FAFC",
}) => {
  const translateX = useSharedValue(-SCREEN_WIDTH);

  useEffect(() => {
    if (!shimmer) return;

    translateX.value = withRepeat(
      withTiming(SCREEN_WIDTH, {
        duration: 1400,
      }),
      -1,
      false,
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: interpolate(
            translateX.value,
            [-SCREEN_WIDTH, SCREEN_WIDTH],
            [-SCREEN_WIDTH, SCREEN_WIDTH],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          borderRadius: circle ? height / 2 : borderRadius,
          backgroundColor: baseColor,
        },
        style,
      ]}
    >
      {shimmer && (
        <AnimatedGradient
          colors={[baseColor, highlightColor, baseColor]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.shimmer, shimmerStyle]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },

  shimmer: {
    width: "40%",
    height: "100%",
  },
});

export default Skeleton;
