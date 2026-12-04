import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import Svg, { Circle, Defs, Mask, Rect } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Colors, fontStyle } from "../../src/theme";
import { fs } from "../../src/utils/scale";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const circleSize = Math.min(width * 0.78, height * 0.42, 360);
  const circleRadius = circleSize / 2;
  const circleCenterY = height * 0.49;

  useEffect(() => {
    requestPermission();
  }, []);

  const takePhoto = async () => {
    if (isCapturing) return;
    if (!cameraRef.current) {
      Alert.alert("Camera is starting", "Please wait a moment and try again.");
      return;
    }

    setIsCapturing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (!photo?.uri) {
        throw new Error("The camera did not return a photo.");
      }

      router.replace({
        pathname: "/(onboard)/documents-details-form",
        params: { selfieUri: photo.uri },
      });
    } catch (error) {
      Alert.alert(
        "Could not take photo",
        error?.message || "Please try again.",
      );
    } finally {
      setIsCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionTitle}>Camera access is needed</Text>
        <Text style={styles.permissionText}>
          Allow camera access to take your verification selfie.
        </Text>
        <Pressable style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionButtonText}>Allow camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="front"
      />

      <Svg
        width={width}
        height={height}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <Mask
            id="face-guide-cutout"
            x="0"
            y="0"
            width={width}
            height={height}
            maskUnits="userSpaceOnUse"
          >
            <Rect width={width} height={height} fill="#fff" />
            <Circle
              cx={width / 2}
              cy={circleCenterY}
              r={circleRadius}
              fill="#000"
            />
          </Mask>
        </Defs>
        <Rect
          width={width}
          height={height}
          fill="#080B10"
          opacity={0.68}
          mask="url(#face-guide-cutout)"
        />
      </Svg>

      <View
        pointerEvents="none"
        style={[
          styles.outerRing,
          {
            left: width / 2 - circleRadius - 8,
            top: circleCenterY - circleRadius - 8,
            width: circleSize + 16,
            height: circleSize + 16,
            borderRadius: (circleSize + 16) / 2,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.faceCircle,
          {
            left: width / 2 - circleRadius,
            top: circleCenterY - circleRadius,
            width: circleSize,
            height: circleSize,
            borderRadius: circleRadius,
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.header,
          { top: Math.max(insets.top + 24, 48) },
        ]}
      >
        <Text style={styles.title}>Position your face</Text>
        <Text style={styles.subtitle}>
          Center your face inside the circle and look at the camera.
        </Text>
      </View>

      <Text
        pointerEvents="none"
        style={[
          styles.faceHint,
          { top: circleCenterY + circleRadius + 18 },
        ]}
      >
        Make sure your face is well lit and fully visible
      </Text>

      <View
        style={[
          styles.captureArea,
          { bottom: Math.max(insets.bottom + 18, 30) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take verification selfie"
          disabled={isCapturing}
          style={({ pressed }) => [
            styles.captureButton,
            pressed && !isCapturing && styles.captureButtonPressed,
            isCapturing && styles.captureButtonDisabled,
          ]}
          onPress={takePhoto}
        >
          {isCapturing ? (
            <ActivityIndicator color={Colors.primary} />
          ) : (
            <View style={styles.captureButtonInner} />
          )}
        </Pressable>
        <Text style={styles.captureLabel}>
          {isCapturing ? "Taking photo..." : "Take photo"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080B10",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    backgroundColor: "#080B10",
  },
  permissionTitle: {
    color: "#fff",
    fontSize: fs(20),
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },
  permissionText: {
    color: "#D1D5DB",
    fontSize: fs(14),
    fontFamily: fontStyle.regular,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 21,
  },
  permissionButton: {
    marginTop: 20,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: Colors.primary,
  },
  permissionButtonText: {
    color: "#fff",
    fontSize: fs(14),
    fontFamily: fontStyle.medium,
  },
  outerRing: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.65)",
  },
  faceCircle: {
    position: "absolute",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    position: "absolute",
    left: 28,
    right: 28,
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: fs(23),
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },
  subtitle: {
    color: "#E5E7EB",
    fontSize: fs(14),
    fontFamily: fontStyle.regular,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 6,
  },
  faceHint: {
    position: "absolute",
    left: 24,
    right: 24,
    color: "#fff",
    fontSize: fs(12),
    fontFamily: fontStyle.regular,
    textAlign: "center",
  },
  captureArea: {
    position: "absolute",
    alignSelf: "center",
    alignItems: "center",
  },
  captureButton: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  captureButtonInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#fff",
  },
  captureButtonPressed: {
    transform: [{ scale: 0.94 }],
  },
  captureButtonDisabled: {
    opacity: 0.7,
  },
  captureLabel: {
    color: "#fff",
    fontSize: fs(13),
    fontFamily: fontStyle.medium,
    marginTop: 8,
  },
});
