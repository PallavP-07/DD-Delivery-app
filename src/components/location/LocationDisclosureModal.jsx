import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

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
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* TITLE */}
            <Text style={styles.title}>Allow Location Access</Text>

            {/* SUBTITLE */}
            <Text style={styles.description}>
              Dear Delivery collects and uses your precise location data to:
            </Text>

            {/* BULLETS */}
            <View style={styles.bulletContainer}>
              <Text style={styles.bullet}>
                • Track your live delivery location
              </Text>

              <Text style={styles.bullet}>• Assign nearby delivery orders</Text>

              <Text style={styles.bullet}>
                • Provide navigation during deliveries
              </Text>

              <Text style={styles.bullet}>
                • Update delivery and rider status in real time
              </Text>
            </View>

            {/* IMPORTANT NOTE */}
            <View style={styles.noteBox}>
              <Text style={styles.noteText}>
                Location data may be collected while you are online for
                delivery, including when the app is minimized or running in the
                background.
              </Text>

              <Text style={styles.noteText2}>
                If location permission is denied, you will not be able to go
                online or receive delivery orders.
              </Text>
            </View>

            {/* BUTTONS */}
            <TouchableOpacity
              style={styles.allowBtn}
              activeOpacity={0.85}
              onPress={onContinue}
            >
              <Text style={styles.allowText}>Allow Location Access</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Not Now</Text>
            </TouchableOpacity>
          </ScrollView>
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
    paddingHorizontal: 20,
  },

  container: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,

    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 8,
    },

    elevation: 10,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
    textAlign: "center",
  },

  description: {
    fontSize: 15,
    color: "#374151",
    lineHeight: 24,
    marginBottom: 18,
    textAlign: "center",
  },

  bulletContainer: {
    marginBottom: 18,
  },

  bullet: {
    fontSize: 15,
    color: "#111827",
    lineHeight: 24,
    marginBottom: 10,
  },

  noteBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  noteText: {
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 22,
  },

  noteText2: {
    fontSize: 13,
    color: "#DC2626",
    lineHeight: 22,
    marginTop: 10,
    fontWeight: "600",
  },

  allowBtn: {
    marginTop: 24,
    backgroundColor: "#16A34A",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
  },

  allowText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  cancelBtn: {
    marginTop: 14,
    alignItems: "center",
    paddingVertical: 8,
  },

  cancelText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "500",
  },
});
