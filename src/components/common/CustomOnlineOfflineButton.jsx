import React, { useRef, useEffect } from "react";
import { Pressable, View, Text, StyleSheet, Animated } from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "../../theme";

const TRACK_WIDTH = 60;
const TRACK_HEIGHT = 28;
const PADDING = 3;

const KNOB_SIZE = TRACK_HEIGHT - PADDING * 2;
const MAX_TRANSLATE = TRACK_WIDTH - KNOB_SIZE - PADDING * 2;

const OnlineToggle = ({ isOnline, onToggle }) => {
  const anim = useRef(new Animated.Value(isOnline ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: isOnline ? 1 : 0,
      friction: 8,
      tension: 90,
      useNativeDriver: false,
    }).start();
  }, [isOnline]);

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle?.();
  };

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, MAX_TRANSLATE],
  });

  const trackColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#ff4d4d", "#32d74b"],
  });

  return (
    <Pressable
      onPress={handlePress}
      style={styles.wrapper}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOnline }}
      accessibilityLabel={isOnline ? "Online" : "Offline"}
    >
      {/* Outside Status Text */}
      <Text style={[styles.statusText, { color: Colors.textLight }]}>
        {isOnline ? "Online" : "Offline"}
      </Text>

      {/* Toggle Track */}
      <Animated.View style={[styles.track, { backgroundColor: trackColor }]}>
        {/* Dynamic Label in Empty Space */}
        {/* <View
          style={[
            styles.labelContainer,
            {
              alignItems: isOnline ? "flex-start" : "flex-end",
              paddingHorizontal: isOnline ? 12 : 4,
            },
          ]}
        >
          <Text style={styles.trackLabel}>
            {isOnline ? "Online" : "Offline"}
          </Text>
        </View> */}

        {/* Knob */}
        <Animated.View
          style={[
            styles.knob,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          <Ionicons
            name={isOnline ? "checkmark" : "close"}
            size={14}
            color={isOnline ? "#32d74b" : "#ff4d4d"}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

export default OnlineToggle;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
  },

  statusText: {
    fontSize: Typography.body,
    fontFamily: fontStyle.regular,
    minWidth: 60,
  },

  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: PADDING,
    justifyContent: "center",
    overflow: "hidden",
  },

  labelContainer: {
    position: "absolute",
    width: "100%",
    justifyContent: "center",
  },

  trackLabel: {
    color: Colors.textLight,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
  },

  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 3,
  },
});
