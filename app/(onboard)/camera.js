import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { fs } from "../../src/utils/scale";

const { width } = Dimensions.get("window");
const CIRCLE_SIZE = width * 0.75;

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  /* ---------------- INIT ---------------- */
  useEffect(() => {
    console.log("📷 Camera screen mounted");
    requestPermission();
  }, []);

  /* ---------------- CAPTURE ---------------- */
  const takePhoto = async () => {
    console.log("📸 Capture button clicked");

    try {
      if (!cameraRef.current) {
        console.log("❌ Camera ref NOT ready");
        return;
      }

      console.log("✅ Camera ref exists");

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.3,
        skipProcessing: true,
      });

      console.log("📷 Photo object:", photo);

      if (!photo?.uri) {
        console.log("❌ No photo URI");
        return;
      }

      console.log("✅ Photo captured:", photo.uri);

      /* -------- NAVIGATE BACK -------- */
      router.replace({
        pathname: "/(onboard)/documents-details-form",
        params: { selfieUri: photo.uri },
      });

      console.log("🚀 Navigated back with image");
    } catch (e) {
      console.log("🔥 Camera error:", e);
    }
  };

  /* ---------------- PERMISSION ---------------- */
  if (!permission) {
    console.log("⏳ Permission loading...");
    return <View />;
  }

  if (!permission.granted) {
    console.log("❌ Permission NOT granted");

    return (
      <View style={styles.center}>
        <Text>No camera permission</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={{ color: "blue", marginTop: 10 }}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  console.log("✅ Permission granted");

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      {/* CAMERA */}
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="front"
      />

      {/* OVERLAY */}
      <View style={styles.overlay}>
        <Text style={styles.title}>Click A picture</Text>
        <Text style={styles.subtitle}>Click a picture to verify yourself</Text>

        {/* CIRCLE MASK */}
        <View style={styles.circleWrapper}>
          <View style={styles.circle} />
        </View>
      </View>

      {/* BUTTON */}
      <TouchableOpacity style={styles.captureBtn} onPress={takePhoto}>
        <Ionicons name="radio-button-on" size={80} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  overlay: {
    flex: 1,
    alignItems: "center",
    paddingTop: 80,
    backgroundColor: "rgba(17, 85, 0, 0.4)", // better than green
  },

  title: {
    fontSize: fs(22),
    fontWeight: "700",
    color: "#fff",
  },

  subtitle: {
    fontSize: fs(14),
    color: "#ddd",
    textAlign: "center",
    marginHorizontal: 40,
    marginTop: 6,
  },

  circleWrapper: {
    marginTop: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 3,
    borderColor: "#FFA500",
  },
  captureBtn: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
