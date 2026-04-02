import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { fontStyle, Typography } from "@/theme";
import Toast from "react-native-toast-message";

/* ================= TYPES ================= */

type FileType = "image" | "pdf" | "audio" | "csv" | "any";

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

type UploadButtonProps = {
  label?: string;
  bgColor?: string;
  textColor?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  height?: number;
  borderRadius?: number;
  fileType?: FileType;
  onPick: (file: NormalizedFile) => void;
  loading?: boolean;
  maxSizeMB?: number; // optional size validation
};

/* ================= COMPONENT ================= */

const UploadButton: React.FC<UploadButtonProps> = ({
  label = "Upload here",
  bgColor = "#59C33C",
  textColor = "#000",
  iconName = "cloud-upload-outline",
  iconColor = "#000",
  height = 56,
  borderRadius = 12,
  fileType = "any",
  onPick,
  loading = false,
  maxSizeMB,
}) => {
  const [internalLoading, setInternalLoading] = useState(false);

  const isBusy = loading || internalLoading;

  /* ================= NORMALIZER ================= */

  const normalizeFile = (asset: any): NormalizedFile => {
    return {
      uri: asset.uri,
      name: asset.name || asset.fileName || `file-${Date.now()}`,
      type:
        asset.mimeType ??
        asset.type ??
        (fileType === "image" ? "image/jpeg" : "application/octet-stream"),
      size: asset.size,
    };
  };

  /* ================= SIZE VALIDATION ================= */

  const validateSize = (size?: number) => {
    if (!maxSizeMB || !size) return true;

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (size > maxBytes) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Max size is ${maxSizeMB}MB`,
      });
      return false;
    }
    return true;
  };

  /* ================= PICK HANDLER ================= */

  const pickFile = async () => {
    if (isBusy) return;

    try {
      setInternalLoading(true);

      /* ---------- IMAGE ---------- */
      if (fileType === "image") {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          Toast.show({
            type: "error",
            text1: "Permission required",
            text2: "Allow gallery access",
          });
          return;
        }

        // 🔥 IMPORTANT: small delay fixes first-open issue
        await new Promise((resolve) => setTimeout(resolve, 200));

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"], // ✅ FIXED
          allowsEditing: false,
          quality: 0.9,
        });

        if (!result.canceled && result.assets?.length) {
          const file = normalizeFile(result.assets[0]);

          if (!validateSize(file.size)) return;

          onPick(file);
        }

        return;
      }

      /* ---------- MIME MAP ---------- */
      const typeMap: Record<FileType, string | string[]> = {
        pdf: "application/pdf",
        audio: ["audio/*", "audio/mpeg", "audio/mp3", "audio/m4a"],
        csv: ["text/csv", "application/csv", "application/vnd.ms-excel"],
        any: "*/*",
        image: ["image/*"],
      };

      /* ---------- DOCUMENT PICK ---------- */
      const result = await DocumentPicker.getDocumentAsync({
        type: typeMap[fileType],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets?.length) {
        const file = normalizeFile(result.assets[0]);

        if (!validateSize(file.size)) return;

        onPick(file);
      }
    } catch (err) {
      console.log("File pick error:", err);
      Alert.alert("Error", "Failed to pick file");
    } finally {
      setInternalLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          height,
          borderRadius,
        },
      ]}
      onPress={pickFile}
      disabled={isBusy}
      activeOpacity={0.85}
    >
      {isBusy ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          <Text style={[styles.text, { color: textColor }]}>{label}</Text>
          <Ionicons name={iconName} size={22} color={iconColor} />
        </>
      )}
    </TouchableOpacity>
  );
};

export default UploadButton;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginVertical: 8,
  },
  text: {
    fontFamily: fontStyle.regular,
    fontSize: Typography.h3,
  },
});
