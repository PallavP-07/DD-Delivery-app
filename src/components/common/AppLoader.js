import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import GradientScreen from "../layout/ScreenLayout";
import { Colors, fontStyle, Typography } from "../../theme";

export default function AppLoader({ label = "Loading...", fullscreen = true }) {
  return (
    <GradientScreen>
      <View style={[styles.container]}>
        <ActivityIndicator size="large" color={Colors.darkGreen} />
        {label ? <Text style={styles.label}>{label}</Text> : null}
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    flex: 1,
  },
  label: {
    marginTop: 8,
    fontSize: Typography.h3,
    color: Colors.darkGreen,
    fontFamily: fontStyle.semiBold,
  },
});
