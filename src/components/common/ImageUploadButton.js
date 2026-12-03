import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors, fontStyle } from "../../theme";
import { fs } from "../../utils/scale";

/* ================= TYPES ================= */

/* ================= COMPONENT ================= */

const ImageUploadButton = ({
  value,
  onChange,
  label = "Upload Image",
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const insets = useSafeAreaInsets();

  /* ================= PERMISSIONS ================= */

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Camera permission is required to take a photo.",
      );
      return false;
    }
    return true;
  };

  /* ================= PICKERS ================= */

  const pickFromLibrary = async () => {
    setSheetVisible(false);
    setLoading(true);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];

        onChange({
          uri: asset.uri,
          name: asset.fileName || `image-${Date.now()}.jpg`,
          type: asset.mimeType || "image/jpeg",
        });
      }
    } catch (e) {
      Alert.alert("Error", "Failed to pick image.");
    } finally {
      setLoading(false);
    }
  };

  const pickFromCamera = async () => {
    setSheetVisible(false);

    const granted = await requestCameraPermission();
    if (!granted) return;

    setLoading(true);

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];

        onChange({
          uri: asset.uri,
          name: asset.fileName || `image-${Date.now()}.jpg`,
          type: asset.mimeType || "image/jpeg",
        });
      }
    } catch (e) {
      Alert.alert("Error", "Failed to capture image.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <>
      <TouchableOpacity
        style={[styles.container, disabled && styles.disabled]}
        activeOpacity={0.85}
        disabled={disabled}
        onPress={() => setSheetVisible(true)}
      >
        {loading ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : value ? (
          <>
            <Image source={{ uri: value.uri }} style={styles.image} />

            {/* Replace Icon */}
            <View style={styles.replaceIcon}>
              <Ionicons name="camera-reverse-outline" size={18} color="#fff" />
            </View>

            {/* Remove Button */}
            <Pressable style={styles.removeBtn} onPress={() => onChange(null)}>
              <Ionicons name="close" size={16} color="#fff" />
            </Pressable>
          </>
        ) : (
          <View style={styles.placeholder}>
            <Ionicons
              name="cloud-upload-outline"
              size={32}
              color={Colors.gray600}
            />
            <Text style={styles.label}>{label}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* ================= BOTTOM SHEET ================= */}

      <Modal visible={sheetVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          {/* Click outside to close */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setSheetVisible(false)}
          />

          <View style={[styles.sheet, { paddingBottom: 20 + insets.bottom }]}>
            <View style={styles.handle} />

            <Pressable style={styles.option} onPress={pickFromCamera}>
              <Ionicons name="camera-outline" size={22} />
              <Text style={styles.optionText}>Take Photo</Text>
            </Pressable>

            <Pressable style={styles.option} onPress={pickFromLibrary}>
              <Ionicons name="image-outline" size={22} />
              <Text style={styles.optionText}>Choose from Gallery</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ImageUploadButton;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    width: "100%",
    height: 120, // 👈 change from aspectRatio
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.gray100,
    overflow: "hidden",
  },
  placeholder: {
    alignItems: "center",
    gap: 6,
  },

  label: {
    fontSize: fs(14),
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  replaceIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: Colors.primary,
    padding: 6,
    borderRadius: 20,
  },

  removeBtn: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 6,
    borderRadius: 20,
  },

  disabled: {
    opacity: 0.5,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: "#fff",
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ccc",
    marginBottom: 16,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },

  optionText: {
    fontSize: fs(16),
  },
});
