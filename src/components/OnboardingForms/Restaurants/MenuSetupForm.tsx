import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  Alert,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Linking,
} from "react-native";
import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

import Toast from "react-native-toast-message";

/* ================= TYPES ================= */

type StepFormProps = {
  onSuccess: () => void;
};

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
};

const MenuSetupForm = ({ onSuccess }: StepFormProps) => {
  const {
    addVendorMenuSetup,
    actionLoading,
    menuSetupCompleted,
    getVendorMenuSetupStatus,
  } = useOnboardingStore();

  const [cuisine, setCuisine] = useState("");
  const [menuCards, setMenuCards] = useState<NormalizedFile[]>([]);
  const [csvFile, setCsvFile] = useState<NormalizedFile | null>(null);
  const [error, setError] = useState<string>("");

  /* ================= EFFECT ================= */

  useEffect(() => {
    getVendorMenuSetupStatus();
  }, [getVendorMenuSetupStatus]);

  /* ================= HELPERS ================= */

  const normalizeImage = (file: any): NormalizedFile | null => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return null;

    const uri = asset.uri.startsWith("file://")
      ? asset.uri
      : `file://${asset.uri}`;

    return {
      uri,
      name:
        asset.fileName ||
        asset.name ||
        uri.split("/").pop() ||
        `image-${Date.now()}.jpg`,
      type: asset.mimeType || asset.type || "image/jpeg",
    };
  };

  const validateFileSize = (file: any, maxMB = 5): boolean => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (asset?.fileSize && asset.fileSize > maxMB * 1024 * 1024) {
      Toast.show({
        type: "error",
        text1: `File too large`,
        text2: `Maximum ${maxMB}MB allowed`,
      });
      return false;
    }
    return true;
  };

  /* ================= HANDLERS ================= */

  const handleMenuCardPick = (file: any) => {
    if (!validateFileSize(file)) return;

    if (menuCards.length >= 10) {
      Toast.show({
        type: "error",
        text1: `Limit reached`,
        text2: "Maximum 10 menu cards allowed",
      });
      return;
    }

    const normalized = normalizeImage(file);
    if (!normalized) return;

    setMenuCards((prev) =>
      prev.some((p) => p.uri === normalized.uri) ? prev : [...prev, normalized],
    );
    setError("");
  };

  const handleCsvPick = (file: any) => {
    if (!validateFileSize(file)) return;

    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;
    if (!asset?.uri) return;

    const name = asset.fileName || asset.name || "";
    if (!name.toLowerCase().endsWith(".csv")) {
      Toast.show({
        type: "error",
        text1: `Invalid file`,
        text2: "Only CSV files are allowed",
      });
      return;
    }

    setCsvFile({
      uri: asset.uri.startsWith("file://") ? asset.uri : `file://${asset.uri}`,
      name,
      type: "text/csv",
    });

    setError("");
  };

  const removeMenuCard = (index: number) => {
    setMenuCards((prev) => prev.filter((_, i) => i !== index));
  };

  /* ================= VALIDATION ================= */

  const canSubmit = useMemo(() => {
    return (
      cuisine.trim().length > 0 || menuCards.length > 0 || csvFile !== null
    );
  }, [cuisine, menuCards, csvFile]);

  /* ================= SUBMIT ================= */

  const handleProceed = async () => {
    if (!canSubmit) {
      setError(
        "Please add Cuisine Type, Menu Card images, or upload Menu Items CSV",
      );
      return;
    }

    try {
      const formData = new FormData();

      if (cuisine.trim()) {
        formData.append("cuisine_type", cuisine.trim());
      }

      menuCards.forEach((card) => {
        formData.append("menu_cards", card as any);
      });

      if (csvFile) {
        formData.append("menu_items_file", csvFile as any);
      }

      const res = await addVendorMenuSetup(formData);

      Toast.show({
        type: "success",
        text1: `${res?.message}`,
        text2: `You earned ${res?.starsEarned?.points} points ⭐`,
      });
      onSuccess();
    } catch (e: any) {
      console.log(e.message)
      Toast.show({
        type: "error",
        text1: `${e?.message}`,
      });
    }
  };

  /* ================= CSV DOWNLOAD ================= */

  const downloadCsv = async () => {
    try {
      const fileUri = FileSystem.documentDirectory + "sample-menu-items.csv";

      await FileSystem.downloadAsync(
        "https://dd-backend.webiknows.cloud/uploads/menu_items/bulk-restaurant-sample.csv",
        fileUri,
      );

      await Sharing.shareAsync(fileUri, {
        mimeType: "text/csv",
        dialogTitle: "Download CSV",
      });
    } catch (error) {
      console.log("Download error:", error);
      Alert.alert("Error", "Failed to download CSV");
    }
  };

  /* ================= UI ================= */

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {menuSetupCompleted && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>✅ Menu Setup Completed</Text>
        </View>
      )}

      {/* ---------- CUISINE ---------- */}
      <Text style={styles.label}>Cuisine Type</Text>
      <Text style={styles.helperText}>
        Add cuisine type to help customers find your restaurant easily.
      </Text>
      <FloatingInput
        label="Cuisine Type"
        placeholder="Eg. North Indian, Chinese"
        value={cuisine}
        required
        onChange={setCuisine}
      />

      {/* ---------- MENU CARDS ---------- */}
      <Text style={styles.sectionLabel}>
        Menu Cards ({menuCards.length}/10)
      </Text>

      <UploadButton
        label="Upload Menu Card"
        bgColor={Colors.primary}
        iconName="camera-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        fileType="image"
        onPick={handleMenuCardPick}
      />

      {menuCards.length > 0 && (
        <View style={styles.previewContainer}>
          {menuCards.map((card, index) => (
            <View key={index} style={styles.previewItem}>
              <Image source={{ uri: card.uri }} style={styles.previewImage} />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removeMenuCard(index)}
              >
                <Text style={styles.removeText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* ---------- CSV ---------- */}
      <View style={styles.divider} />

      <Text style={styles.sectionLabel}>Menu Items CSV</Text>
      <Text style={styles.helperText}>
        Upload CSV to add menu items in bulk.
      </Text>

      <TouchableOpacity onPress={downloadCsv}>
        <Text style={styles.downloadText}>Download sample CSV</Text>
      </TouchableOpacity>

      <UploadButton
        label={
          csvFile
            ? csvFile.name.length > 22
              ? csvFile.name.slice(0, 18) + "..."
              : csvFile.name
            : "Upload CSV"
        }
        bgColor={Colors.primary}
        iconName="document-outline"
        iconColor={Colors.textLight}
        textColor={Colors.textLight}
        onPick={handleCsvPick}
      />

      {csvFile && (
        <TouchableOpacity onPress={() => setCsvFile(null)}>
          <Text style={styles.removeCsv}>Remove CSV</Text>
        </TouchableOpacity>
      )}

      {/* ---------- SUBMIT ---------- */}
      <PrimaryButton
        title={
          menuSetupCompleted
            ? "Completed"
            : actionLoading
              ? "Uploading..."
              : "Save & Proceed"
        }
        fullWidth
        loading={actionLoading}
        disabled={!canSubmit || menuSetupCompleted || actionLoading}
        onPress={handleProceed}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
};

export default MenuSetupForm;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 40,
    backgroundColor: Colors.textLight,
  },
  error: {
    color: Colors.brandRed,
    margin: 16,
  },
  completedBadge: {
    backgroundColor: "#d4edda",
    padding: 16,
    borderRadius: 12,
    margin: 16,
    alignItems: "center",
  },
  completedText: {
    color: "#155724",
    fontFamily: fontStyle.semiBold,
    fontSize: 16,
  },
  label: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
     marginHorizontal: 8,
  },
  sectionLabel: {
    fontSize:Typography.body,
    fontFamily: fontStyle.medium,
    marginHorizontal:8,
    marginVertical:4,
  },
  previewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 16,
    marginVertical: 10,
  },
  previewItem: {
    position: "relative",
    margin: 6,
  },
  previewImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  removeBtn: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#dc3545",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 24,
  },
  submitBtn: {
    marginTop: 24,
  },
  helperText: {
    fontSize:Typography.small,
    color: Colors.gray600,
    fontFamily:fontStyle.regular,
    marginHorizontal: 8,
    marginBottom: 4,
  },
  downloadText: {
    fontSize: 13,
    color: Colors.primary,
    marginHorizontal: 16,
    marginBottom: 12,
    textDecorationLine: "underline",
  },
  removeCsv: {
    color: Colors.brandRed,
    marginHorizontal: 16,
    marginTop: 6,
  },
});
