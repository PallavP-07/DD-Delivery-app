import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { fs } from "../../utils/scale";

export default function BackgroundLocationModal({
  visible,
  onEnable,
  onLater,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onLater}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* ICON */}

          <View style={styles.iconCircle}>
            <Ionicons name="navigate" size={27} color="#2563EB" />
          </View>

          {/* TITLE */}

          <Text style={styles.title}>Keep Location Active</Text>

          {/* MESSAGE */}

          <Text style={styles.description}>
            For the best delivery experience, allow location access in the
            background.
          </Text>

          {/* BENEFITS */}

          <View style={styles.infoBox}>
            <View style={styles.row}>
              <Ionicons
                name="notifications-outline"
                size={19}
                color="#2563EB"
              />

              <Text style={styles.rowText}>Receive nearby delivery orders</Text>
            </View>

            <View style={styles.row}>
              <Ionicons name="map-outline" size={19} color="#2563EB" />

              <Text style={styles.rowText}>Keep customer tracking updated</Text>
            </View>

            <View style={styles.row}>
              <Ionicons
                name="phone-portrait-outline"
                size={19}
                color="#2563EB"
              />

              <Text style={styles.rowText}>
                Continue tracking when the app is in background
              </Text>
            </View>
          </View>

          {/* PLATFORM MESSAGE */}

          <Text style={styles.platformText}>
            {Platform.OS === "ios"
              ? 'On iPhone, choose "Always" in Location settings for the best experience.'
              : "Allow background location so you can stay available while using other apps."}
          </Text>

          {/* PRIMARY */}

          <TouchableOpacity
            style={styles.enableButton}
            activeOpacity={0.85}
            onPress={onEnable}
          >
            <Text style={styles.enableText}>Enable Background Location</Text>

            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          {/* SECONDARY */}

          <TouchableOpacity
            style={styles.laterButton}
            activeOpacity={0.7}
            onPress={onLater}
          >
            <Text style={styles.laterText}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 20,
  },

  container: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 21,
    paddingBottom: 15,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.18,
    shadowRadius: 18,

    elevation: 10,
  },

  iconCircle: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#EFF6FF",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  title: {
    fontSize: fs(20),
    lineHeight: 26,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 7,
  },

  description: {
    fontSize: fs(14),
    lineHeight: 20,
    color: "#6B7280",
    textAlign: "center",
    marginHorizontal: 5,
    marginBottom: 15,
  },

  infoBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 10,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 21,
  },

  rowText: {
    flex: 1,
    marginLeft: 10,
    fontSize: fs(13),
    lineHeight: 18,
    color: "#374151",
    fontWeight: "500",
  },

  platformText: {
    fontSize: fs(12),
    lineHeight: 17,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 12,
    marginHorizontal: 3,
  },

  enableButton: {
    height: 49,
    borderRadius: 14,
    backgroundColor: "#2563EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 13,
    paddingHorizontal: 15,
  },

  enableText: {
    color: "#FFFFFF",
    fontSize: fs(14.5),
    fontWeight: "700",
    marginRight: 8,
  },

  laterButton: {
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },

  laterText: {
    color: "#6B7280",
    fontSize: fs(13.5),
    fontWeight: "600",
  },
});
