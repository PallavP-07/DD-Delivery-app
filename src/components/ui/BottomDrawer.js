import React from "react";
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import {
  Colors,
  Spacing,
  Radius,
  Shadows,
  fontStyle,
  Typography,
} from "../../theme";

export default function BottomDrawer({
  children,
  heightPercent = 0.85, // safer default
  headerTitle,
}) {
  const { height, width } = useWindowDimensions();
  const isTablet = width >= 768;

  // ✅ limit height (prevents going above screen)
  const maxHeight = height * (isTablet ? 0.7 : 0.9);
  const drawerHeight = Math.min(height * heightPercent, maxHeight);

  return (
    <View style={[styles.wrapper]}>
      {headerTitle && (
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{headerTitle}</Text>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.drawer, { maxHeight: drawerHeight }]}>
          <KeyboardAwareScrollView
            enableOnAndroid
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={80}
            contentContainerStyle={styles.content}
          >
            {children}
          </KeyboardAwareScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: "flex-end",
  },

  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  headerTitle: {
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.h3,
    color: Colors.textDark,
  },

  drawer: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    paddingTop: Spacing.sm,
    ...Shadows.lg,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100, // 👈 important for keyboard space
  },
});