import React, { useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import Slider from "@react-native-community/slider";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors, Typography } from "../../theme";
import { fs } from "../../../utils/scale";

const SliderInput = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
  showBubble = true,
  haptic = true,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const percent = ((value - min) / (max - min)) * 100;

  const animateIn = () => {
    Animated.spring(scale, {
      toValue: 1.15,
      useNativeDriver: true,
    }).start();
  };

  const animateOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleChange = (val) => {
    onChange(val);
    if (haptic) Haptics.selectionAsync();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>

        {showBubble && (
          <Animated.View style={[styles.bubble, { transform: [{ scale }] }]}>
            <Text style={styles.bubbleText}>
              {value}
              {unit}
            </Text>
          </Animated.View>
        )}
      </View>

      {/* Slider wrapper */}
      <View style={styles.sliderWrapper}>
        {/* Track background */}
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>

        {/* Native slider (hidden thumb) */}
        <Slider
          value={value}
          minimumValue={min}
          maximumValue={max}
          step={step}
          onSlidingStart={animateIn}
          onSlidingComplete={animateOut}
          onValueChange={handleChange}
          minimumTrackTintColor="transparent"
          maximumTrackTintColor="transparent"
          thumbTintColor="transparent"
          style={styles.slider}
        />

        {/* Big Expo Icon Thumb */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.iconThumb,
            {
              left: `${percent}%`,
              transform: [{ scale }],
            },
          ]}
        >
          <View style={styles.thumbBubble}>
            <Feather name="circle" size={14} color={Colors.primary} />
          </View>
        </Animated.View>
      </View>

      {/* Range labels */}
      <View style={styles.rangeRow}>
        <Text style={styles.rangeText}>
          {min}
          {unit}
        </Text>
        <Text style={styles.rangeText}>
          {max}
          {unit}
        </Text>
      </View>
    </View>
  );
};

export default SliderInput;
const styles = StyleSheet.create({
  container: {},

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  label: {
    ...Typography.body,
    color: Colors.textDark,
  },

  bubble: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },

  bubbleText: {
    fontSize: fs(12),
    fontWeight: "600",
    color: "#fff",
  },

  sliderWrapper: {
    justifyContent: "center",
  },

  progressBg: {
    height: 6,
    borderRadius: 6,
    backgroundColor: Colors.gray300,
    overflow: "hidden",
  },

  progressFill: {
    height: 6,
    backgroundColor: Colors.primary,
  },

  slider: {
    position: "absolute",
    width: "100%",
    height: 40,
  },

  iconThumb: {
    position: "absolute",
    marginLeft: -16,
    top: -10,
  },

  thumbBubble: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 6,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  rangeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  rangeText: {
    ...Typography.small,
    color: Colors.gray600,
  },
});
