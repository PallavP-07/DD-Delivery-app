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

export default function LocationDisclosureModal({
  visible,
  onContinue,
  onClose,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* ================= LOCATION ICON ================= */}

          <View style={styles.iconCircle}>
            <Ionicons name="location" size={28} color="#16A34A" />
          </View>

          {/* ================= TITLE ================= */}

          <Text style={styles.title}>Turn On Live Location</Text>

          {/* ================= DESCRIPTION ================= */}

          <Text style={styles.description}>
            Your location helps us assign nearby delivery orders and keep
            customers updated during your delivery.
          </Text>

          {/* ================= INFO ================= */}

          <View style={styles.infoBox}>
            <View style={styles.infoRow}>
              <Ionicons name="navigate-outline" size={19} color="#16A34A" />

              <Text style={styles.infoText}>Find delivery orders near you</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="map-outline" size={19} color="#16A34A" />

              <Text style={styles.infoText}>
                Share your live delivery location
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons
                name="phone-portrait-outline"
                size={19}
                color="#16A34A"
              />

              <Text style={styles.infoText}>
                Keep tracking while the app is in the background
              </Text>
            </View>
          </View>

          {/* ================= IOS INFO ================= */}

          {Platform.OS === "ios" && (
            <View style={styles.iosBox}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color="#2563EB"
              />

              <Text style={styles.iosText}>
                On iPhone, you may need to allow{" "}
                <Text style={styles.iosBold}>Always</Text> location access to
                stay online when the app is running in the background.
              </Text>
            </View>
          )}

          {/* ================= REQUIRED ================= */}

          <Text style={styles.requiredText}>
            Location access is required to go online.
          </Text>

          {/* ================= PRIMARY BUTTON ================= */}

          <TouchableOpacity
            style={styles.continueButton}
            activeOpacity={0.85}
            onPress={onContinue}
          >
            <Text style={styles.continueText}>Continue</Text>

            <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
          </TouchableOpacity>

          {/* ================= SECONDARY BUTTON ================= */}

          <TouchableOpacity
            style={styles.notNowButton}
            activeOpacity={0.7}
            onPress={onClose}
          >
            <Text style={styles.notNowText}>Not Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  /* =========================================================
     OVERLAY
  ========================================================= */

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 20,
  },

  /* =========================================================
     CONTAINER
  ========================================================= */

  container: {
    width: "100%",
    maxWidth: 420,

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 15,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.18,
    shadowRadius: 20,

    elevation: 12,
  },

  /* =========================================================
     LOCATION ICON
  ========================================================= */

  iconCircle: {
    width: 58,
    height: 58,

    borderRadius: 29,

    backgroundColor: "#EAF7E6",

    alignSelf: "center",

    alignItems: "center",
    justifyContent: "center",

    marginBottom: 13,
  },

  /* =========================================================
     TITLE
  ========================================================= */

  title: {
    fontSize: fs(21),
    lineHeight: 27,

    fontWeight: "700",

    color: "#111827",

    textAlign: "center",

    marginBottom: 7,
  },

  /* =========================================================
     DESCRIPTION
  ========================================================= */

  description: {
    fontSize: fs(14),
    lineHeight: 20,

    color: "#6B7280",

    textAlign: "center",

    marginHorizontal: 5,

    marginBottom: 16,
  },

  /* =========================================================
     INFO BOX
  ========================================================= */

  infoBox: {
    backgroundColor: "#F7FAF5",

    borderRadius: 14,

    paddingHorizontal: 13,
    paddingVertical: 11,

    borderWidth: 1,
    borderColor: "#E3EDDF",

    gap: 10,
  },

  /* =========================================================
     INFO ROW
  ========================================================= */

  infoRow: {
    flexDirection: "row",

    alignItems: "center",

    minHeight: 21,
  },

  infoText: {
    flex: 1,

    marginLeft: 10,

    fontSize: fs(13.5),
    lineHeight: 19,

    color: "#374151",

    fontWeight: "500",
  },

  /* =========================================================
     IOS INFO
  ========================================================= */

  iosBox: {
    flexDirection: "row",

    alignItems: "flex-start",

    backgroundColor: "#EFF6FF",

    borderRadius: 12,

    paddingHorizontal: 12,
    paddingVertical: 10,

    marginTop: 11,

    borderWidth: 1,
    borderColor: "#DBEAFE",
  },

  iosText: {
    flex: 1,

    marginLeft: 8,

    fontSize: fs(12.5),
    lineHeight: 18,

    color: "#475569",
  },

  iosBold: {
    fontWeight: "700",
    color: "#1E40AF",
  },

  /* =========================================================
     REQUIRED
  ========================================================= */

  requiredText: {
    fontSize: fs(12),

    lineHeight: 17,

    color: "#B45309",

    textAlign: "center",

    fontWeight: "600",

    marginTop: 12,
    marginBottom: 11,
  },

  /* =========================================================
     CONTINUE BUTTON
  ========================================================= */

  continueButton: {
    height: 49,

    borderRadius: 14,

    backgroundColor: "#16A34A",

    flexDirection: "row",

    alignItems: "center",
    justifyContent: "center",

    paddingHorizontal: 20,

    shadowColor: "#16A34A",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 7,

    elevation: 3,
  },

  continueText: {
    color: "#FFFFFF",

    fontSize: fs(15.5),

    fontWeight: "700",

    marginRight: 8,
  },

  /* =========================================================
     NOT NOW
  ========================================================= */

  notNowButton: {
    height: 38,

    alignItems: "center",
    justifyContent: "center",

    marginTop: 3,
  },

  notNowText: {
    color: "#6B7280",

    fontSize: fs(13.5),

    fontWeight: "600",
  },
});
