import { Colors, fontStyle, Typography } from "@/theme";
import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
} from "react-native";

interface Props {
  visible: boolean;
  title: string;
  description?: string;
  image?: ImageSourcePropType;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModal = ({
  visible,
  title,
  description,
  image,
  confirmText = "Yes",
  cancelText = "No",
  confirmColor = Colors.primary,
  onConfirm,
  onCancel,
}: Props) => {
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
          {image && (
            <Image source={image} style={styles.image} resizeMode="contain" />
          )}

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Optional description */}
          {description && <Text style={styles.description}>{description}</Text>}

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.confirmBtn, { backgroundColor: confirmColor }]}
              onPress={onConfirm}
            >
              <Text style={styles.confirmText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.52)",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "85%",
    backgroundColor: Colors.textLight,
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    elevation: 8,
  },
  image: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  title: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    textAlign: "center",
  },
  description: {
    marginTop: 8,
    fontSize: Typography.tiny,
    color: Colors.gray600,
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },
  buttonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 16,
    marginTop: 20,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.lightBackground,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelText: {
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },
  confirmText: {
    color: Colors.textLight,
    fontFamily: fontStyle.medium,
    fontSize: Typography.body,
  },
});
