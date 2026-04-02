import React, { useEffect, useRef } from "react";
import { Image, StyleSheet, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { moderateScale as ms } from "react-native-size-matters";
import { Colors } from "../../theme";

export default function GradientSplashScreen({ onFinish }) {
  const finishedRef = useRef(false);
  const { width, height } = useWindowDimensions();

  const isTablet = width >= 768;
  useEffect(() => {
    if (!onFinish) return;

    const timeout = setTimeout(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish();
    }, 2500);

    return () => clearTimeout(timeout);
  }, [onFinish]);

  const logoSize = isTablet ? ms(width * 0.5) : ms(width * 0.8);

  return (
    <LinearGradient
      colors={[Colors.primary, Colors.lightBackground, Colors.background]}
      locations={[0, 0.6, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <Image
        source={require("../../../assets/png/logo.webp")}
        style={{
          width: logoSize,
          height: logoSize,
        }}
        fadeDuration={0}
        resizeMode="contain"
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
