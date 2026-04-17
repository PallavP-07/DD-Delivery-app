import React, { useRef, useEffect } from "react";
import {
  Pressable,
  View,
  Text,
  StyleSheet,
  Animated,
} from "react-native";
import * as Haptics from "expo-haptics";
import { fontStyle, Typography } from "../../theme";

const TRACK_WIDTH = 64;
const TRACK_HEIGHT = 32;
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
  }, [isOnline, anim]);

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
    outputRange: ["#fe342d", "#55ff00"],
  });

  return (
    <Pressable
      onPress={handlePress}
      style={styles.wrapper}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOnline }}
      accessibilityLabel={isOnline ? "Online" : "Offline"}
    >
      <Text style={[styles.statusText, { color: isOnline ? "#ffffff" : "#000000" }]}>
        {isOnline ? "Online" : "Offline"}
      </Text>

      <Animated.View style={[styles.track, { backgroundColor: trackColor }]}>
        <Animated.View
          style={[
            styles.knob,
            {
              transform: [{ translateX }],
            },
          ]}
        />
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
    fontSize:Typography.small,
    fontFamily:fontStyle.semiBold,
    minWidth: 52,
  },

  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: PADDING,
    justifyContent: "center",
  },

  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});