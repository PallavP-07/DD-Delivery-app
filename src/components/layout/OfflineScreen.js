import React, { useEffect, useRef, useState } from "react";
import { Animated, Text, StyleSheet, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, fontStyle } from "../../theme";
import { fs } from "../../utils/scale";

export default function NetworkStatusBar() {
  const [visible, setVisible] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  const slideAnim = useRef(new Animated.Value(-60)).current;
  const hideTimer = useRef(null);

  const show = () => {
    setVisible(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      damping: 15,
      stiffness: 120,
      useNativeDriver: true,
    }).start();
  };

  const hide = () => {
    Animated.timing(slideAnim, {
      toValue: -60,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected;

      if (connected === isConnected) return;

      setIsConnected(connected);

      show();

      if (hideTimer.current) clearTimeout(hideTimer.current);

      if (connected) {
        hideTimer.current = setTimeout(hide, 1200);
      }
    });

    return unsubscribe;
  }, [isConnected]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: isConnected ? Colors.primary : Colors.brandRed,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <SafeAreaView edges={["top"]}>
        <View style={styles.content}>
          <Ionicons
            name={isConnected ? "wifi" : "wifi-outline"}
            size={20}
            color={Colors.textLight}
          />

          <Text style={styles.text}>
            {isConnected ? "Back Online" : "No Internet"}
          </Text>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    elevation: 10,
    paddingVertical: 8,
  },
  content: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  text: {
    color: Colors.textLight,
    fontFamily: fontStyle.regular,
    fontSize: fs(14),
  },
});
