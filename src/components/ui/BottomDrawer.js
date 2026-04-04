import React from "react";
import {
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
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
  heightPercent = 0.7,
  headerTitle,
}) {
  const { height, width } = useWindowDimensions();

  const isTablet = width >= 768;

  // responsive height
  const drawerHeight =
    height * (isTablet ? heightPercent * 0.8 : heightPercent);

  return (
    <View style={[styles.wrapper, Shadows.lg]}>
      {headerTitle && (
        <View style={styles.header}>
          <Text allowFontScaling={false} style={styles.headerTitle}>
            {headerTitle}
          </Text>
        </View>
      )}

      <View style={[styles.drawer, { height: drawerHeight }]}>
        <KeyboardAwareScrollView
          enableOnAndroid
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          extraScrollHeight={Platform.OS === "ios" ? 24 : 40}
          contentContainerStyle={[styles.content, { flexGrow: 1 }]}
        >
          {children}
        </KeyboardAwareScrollView>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: "flex-end",
  },

  // overlay: {
  //   ...StyleSheet.absoluteFillObject,
  //   backgroundColor: Colors.overlay, // nicer dim effect
  // },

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
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
});
