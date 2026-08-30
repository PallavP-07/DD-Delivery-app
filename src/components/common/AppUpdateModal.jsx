import {
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Colors, fontStyle, Typography } from "../../theme";

export default function AppUpdateModal({
  visible,
  forceUpdate,
  appUrl,
  onClose,
}) {
  const handleUpdate = async () => {
    if (!appUrl) {
      return;
    }

    try {
      await Linking.openURL(appUrl);
    } catch (error) {
      console.warn("Failed to open app store:", error);
    }
  };

  const handleLater = () => {
    if (forceUpdate) {
      return;
    }

    onClose?.();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        // Android back button
        // Only allow closing for optional updates.
        if (!forceUpdate) {
          onClose?.();
        }
      }}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>
            {forceUpdate ? "Update Required" : "Update Available"}
          </Text>

          <Text style={styles.message}>
            {forceUpdate
              ? "A new version of the app is required. Please update to continue using the app."
              : "A new version of the app is available. Update now to get the latest features and improvements."}
          </Text>

          <Pressable
            style={[styles.updateButton, !appUrl && styles.disabledButton]}
            onPress={handleUpdate}
            disabled={!appUrl}
          >
            <Text style={styles.updateButtonText}>Update Now</Text>
          </Pressable>

          {!forceUpdate && (
            <Pressable style={styles.laterButton} onPress={handleLater}>
              <Text style={styles.laterButtonText}>Maybe Later</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.69)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  container: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: Colors.gray100,
    borderRadius: 16,
    padding: 20,
  },

  title: {
    color: Colors.darkGreen,
    fontSize: Typography.h3,
    fontFamily: fontStyle.bold,
    textAlign: "center",
    marginBottom: 18,
  },

  message: {
    color: Colors.gray600,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
    lineHeight: 20,
    textAlign: "center",
  },

  updateButton: {
    marginTop: 16,
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.5,
  },

  updateButtonText: {
    color: Colors.textLight,
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
  },

  laterButton: {
    marginTop: 16,
    paddingVertical: 8,
    alignItems: "center",
  },

  laterButtonText: {
    color: Colors.gray600,
    fontSize: Typography.tiny,
    fontFamily: fontStyle.semiBold,
  },
});
