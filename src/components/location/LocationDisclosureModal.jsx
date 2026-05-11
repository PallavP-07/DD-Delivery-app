import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function LocationDisclosureModal({
  visible,
  onContinue,
  onClose,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>
            Allow Location Access
          </Text>

          <Text style={styles.text}>
            Dear Delivery collects location data to:
          </Text>

          <Text style={styles.bullet}>
            • Track rider location in real time
          </Text>

          <Text style={styles.bullet}>
            • Assign nearby delivery orders
          </Text>

          <Text style={styles.bullet}>
            • Provide delivery navigation
          </Text>

          <Text style={styles.bullet}>
            • Update delivery status
          </Text>

          <Text style={styles.footer}>
            Location may be collected even when the app
            is minimized while you are online for delivery.
          </Text>

          <TouchableOpacity
            style={styles.btn}
            onPress={onContinue}
          >
            <Text style={styles.btnText}>Continue</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancel}>Not Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },
  box: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  text: {
    fontSize: 15,
    marginBottom: 12,
  },
  bullet: {
    fontSize: 14,
    marginBottom: 8,
  },
  footer: {
    marginTop: 16,
    fontSize: 13,
    color: "#666",
  },
  btn: {
    marginTop: 20,
    backgroundColor: "#4CAF50",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
  },
  cancel: {
    textAlign: "center",
    marginTop: 12,
    color: "#777",
  },
});