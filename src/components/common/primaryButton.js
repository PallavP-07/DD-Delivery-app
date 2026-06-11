import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
} from "react-native";
import * as Haptics from "expo-haptics";
import { moderateScale as ms } from "react-native-size-matters";

import { Colors, fontStyle, Spacing, Radius } from "../../theme";

export function PrimaryButton({
  title,
  onPress,
  fullWidth = false,
  loading = false,
  disabled = false,
  backgroundColor = Colors.primary,
  textColor = Colors.textLight,
  haptic = "light",
  style,
  textStyle,
}) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const isDisabled = disabled || loading;

  /* ---------------- responsive sizing ---------------- */

  const paddingVertical = isTablet ? Spacing.lg : Spacing.md;
  const paddingHorizontal = isTablet ? Spacing.xl : Spacing.lg;
  const minHeight = ms(isTablet ? 56 : 48);

  /* ---------------- press handler ---------------- */

  const handlePress = async () => {
    if (isDisabled) return;

    if (haptic !== "none") {
      const map = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      };

      try {
        await Haptics.impactAsync(map[haptic]);
      } catch (e) {
        // ignore errors safely
      }
    }

    if (onPress) {
      await onPress();
    }
  };

  /* ---------------- render ---------------- */

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      disabled={isDisabled}
      android_ripple={{ color: Colors.overlay }}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        {
          backgroundColor,
          paddingVertical,
          paddingHorizontal,
          minHeight,
          opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text
          allowFontScaling={false}
          style={[styles.text, { color: textColor }, textStyle]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

/* ---------------- styles ---------------- */

const styles = StyleSheet.create({
  button: {
    borderRadius: Radius.sm,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },

  fullWidth: {
    alignSelf: "stretch",
  },

  text: {
    fontSize: ms(16),
    fontFamily: fontStyle.medium,
  },
});
