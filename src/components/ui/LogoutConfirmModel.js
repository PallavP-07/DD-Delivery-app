import { Colors, fontStyle, Typography } from "@/theme";
import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";

interface Props {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const LogoutConfirmModal = ({ visible, onConfirm, onCancel }: Props) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Image */}
          <Image
            source={require("@/assets/png/logout.png")} // 👈 your asset image
            style={styles.image}
            resizeMode="contain"
          />

          {/* Text */}
          <Text style={styles.title}>Are You Sure You Want To Logout ?</Text>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.yesBtn} onPress={onConfirm}>
              <Text style={styles.yesText}>Yes</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.noBtn} onPress={onCancel}>
              <Text style={styles.noText}>No</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default LogoutConfirmModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.52)",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "85%",
    backgroundColor: Colors.textLight,
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    elevation: 8,
  },
  image: {
    width: 140,
    height: 140,
    marginBottom: 10,
  },
  title: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: 18,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 16,
  },
  yesBtn: {
    flex: 1,
    backgroundColor: Colors.lightBackground,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  noBtn: {
    flex: 1,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  yesText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },
  noText: {
    color: Colors.textLight,
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },
});
