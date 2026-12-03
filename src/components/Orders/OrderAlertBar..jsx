import React, { useMemo } from "react";
import { Text, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useDeliveryStore } from "../../store/orderStore"; // ✅ FIXED
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../theme";
import { fs } from "../../utils/scale";

export default function OrderAlertBar() {
  const insets = useSafeAreaInsets();

  // ✅ use correct store
  const orders = useDeliveryStore((s) => s.orders);
  const sheetOpen = useDeliveryStore((s) => s.sheetOpen);
  const openSheet = useDeliveryStore((s) => s.openSheet);

  // ✅ pending = incoming delivery requests
  const pendingCount = useMemo(() => {
    return orders.filter((o) => o.status === "pending").length;
  }, [orders]);

  const alertVisible = pendingCount > 0 && !sheetOpen;

  // Animation
  const translateY = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY < 0) {
        translateY.value = e.translationY;
      }
    })
    .onEnd(() => {
      if (translateY.value < -40) {
        runOnJS(openSheet)();
      }
      translateY.value = withTiming(0);
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!alertVisible) return null;

  return (
    <GestureDetector gesture={pan}>
      <Pressable onPress={openSheet}>
        <Animated.View
          style={[styles.container, style, { bottom: insets.bottom + 12 }]}
        >
          <Ionicons
            name="chevron-up-outline"
            size={28}
            color={Colors.textLight}
          />
          <Text style={styles.text}>
            {pendingCount} new {pendingCount === 1 ? "order" : "orders"}
          </Text>
        </Animated.View>
      </Pressable>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    alignItems: "center",
    zIndex: 999,
  },
  text: {
    color: "white",
    fontWeight: "600",
    fontSize: fs(16),
  },
});
