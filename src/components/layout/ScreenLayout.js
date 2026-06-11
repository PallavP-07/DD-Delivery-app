import { LinearGradient } from "expo-linear-gradient";
import { StatusBar, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function GradientScreen({ children }) {
  return (
    <LinearGradient
      colors={["#73d24a", "rgb(239, 255, 231)", "#ffffff"]}
      locations={[0, 0.6, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <StatusBar backgroundColor="#73d24a" barStyle="light-content" />

      {/* 🔥 FIX: disable bottom safe area */}
      <SafeAreaView
        style={styles.safeArea}
        edges={["top", "left", "right", "bottom"]}
      >
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
});
