import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { Colors, fontStyle, Typography } from "@/theme";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import Toast from "react-native-toast-message";
import UploadButton from "@/components/common/UploadFile";

import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
/* ================= TYPES ================= */

type Mode = "manual" | "csv";

type BranchForm = {
  id: string;
  branchName: string;
  address: string;
};

type NormalizedFile = {
  uri: string;
  name: string;
  type: string;
};

/* ================= HELPERS ================= */

const createBranch = (): BranchForm => ({
  id: Math.random().toString(36).slice(2),
  branchName: "",
  address: "",
});

const isValidAddress = (address: string) => {
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length >= 2;
};

/* ================= MAIN CONTAINER ================= */

const BranchSetupContainer = ({ onSuccess }: { onSuccess: () => void }) => {
  const [mode, setMode] = useState<Mode>("csv");
  const [branchCount, setBranchCount] = useState("");

  const parsedCount = Number(branchCount) || 0;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Total Number Of Branches</Text>

      <FloatingInput
        label="Add here"
        value={branchCount}
        keyboardType="numeric"
        onChange={(v) => setBranchCount(v.replace(/[^0-9]/g, ""))}
      />

      {mode === "csv" ? (
        <>
          <BranchCSVUpload branchCount={parsedCount} onSuccess={onSuccess} />
          <TouchableOpacity onPress={() => setMode("manual")}>
            <Text style={styles.switchText}>Setup Manually</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <BranchManagementForm onSuccess={onSuccess} />
          <TouchableOpacity onPress={() => setMode("csv")}>
            <Text style={styles.switchText}>Upload via CSV</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

export default BranchSetupContainer;

/* ================= MANUAL FORM ================= */

const BranchManagementForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const { addVendorBranches, actionLoading } = useOnboardingStore();

  const [branches, setBranches] = useState<BranchForm[]>([createBranch()]);

  const updateBranch = (
    id: string,
    key: "branchName" | "address",
    value: string,
  ) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [key]: value } : b)),
    );
  };

  const addBranch = () => {
    setBranches((prev) => [...prev, createBranch()]);
  };

  const removeBranch = (id: string) => {
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };

  const validationError = useMemo(() => {
    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];

      if (!b.branchName.trim()) return `Branch ${i + 1}: Branch name required`;

      if (!b.address.trim()) return `Branch ${i + 1}: Address required`;

      if (!isValidAddress(b.address))
        return `Branch ${i + 1}: Use comma format (Street, City)`;
    }
    return null;
  }, [branches]);

  const handleSave = async () => {
    if (validationError) {
      Alert.alert("Validation Error", validationError);
      return;
    }

    const payload = branches.map((b) => ({
      branch_name: b.branchName.trim(),
      address: b.address.trim(),
      latitude: 28.6915,
      longitude: 77.201,
    }));

    try {
      await addVendorBranches(payload); // YOUR ORIGINAL API
      Toast.show({
        type: "success",
        text1: "Branch Created Successfully",
      });
      onSuccess();
    } catch {
      Alert.alert("Error", "Failed to save branches");
    }
  };

  return (
    <View style={{ marginTop: 20 }}>
      {branches.map((branch, index) => (
        <View key={branch.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.branchTitle}>Branch {index + 1}</Text>

            {branches.length > 1 && (
              <TouchableOpacity
                onPress={() => removeBranch(branch.id)}
                disabled={actionLoading}
              >
                <Ionicons
                  name="trash-outline"
                  size={22}
                  color={Colors.brandRed}
                />
              </TouchableOpacity>
            )}
          </View>

          <FloatingInput
            label="Branch Name"
            value={branch.branchName}
            onChange={(v) => updateBranch(branch.id, "branchName", v)}
          />

          <FloatingInput
            label="Branch Address"
            value={branch.address}
            onChange={(v) => updateBranch(branch.id, "address", v)}
          />

          <Text style={styles.hint}>Use comma format (Street, Area, City)</Text>
        </View>
      ))}

      {/* ADD MORE BUTTON RESTORED */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={addBranch}
        disabled={actionLoading}
      >
        <MaterialIcons
          name="add-circle-outline"
          size={20}
          color={Colors.darkGreen}
        />
        <Text style={styles.addText}>Add another branch</Text>
      </TouchableOpacity>

      <PrimaryButton
        title="Save & Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!!validationError || actionLoading}
        onPress={handleSave}
      />
    </View>
  );
};

/* ================= CSV UPLOAD ================= */

const BranchCSVUpload = ({
  branchCount,
  onSuccess,
}: {
  branchCount: number;
  onSuccess: () => void;
}) => {
  const { uploadBranchCsv, actionLoading } = useOnboardingStore();

  const [csvFile, setCsvFile] = useState<NormalizedFile | null>(null);

  /* ---------------- FILE NORMALIZATION ---------------- */

  const normalizeCsv = (file: any): NormalizedFile | null => {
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
        `branches-${Date.now()}.csv`,
      type: "text/csv",
    };
  };

  /* ---------------- FILE SIZE VALIDATION ---------------- */

  const validateFileSize = (file: any, maxMB = 5) => {
    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    if (asset?.fileSize && asset.fileSize > maxMB * 1024 * 1024) {
      Toast.show({
        type: "error",
        text1: "File too large",
        text2: `Maximum ${maxMB}MB allowed`,
      });
      return false;
    }

    return true;
  };

  /* ---------------- CSV PICK ---------------- */

  const handleCsvPick = (file: any) => {
    if (!validateFileSize(file)) return;

    const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

    const name = asset?.fileName || asset?.name || "";

    if (!name.toLowerCase().endsWith(".csv")) {
      Toast.show({
        type: "error",
        text1: "Invalid file",
        text2: "Only CSV files allowed",
      });
      return;
    }

    const normalized = normalizeCsv(file);

    if (!normalized) return;

    setCsvFile(normalized);
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async () => {
    if (!branchCount || branchCount <= 0) {
      Alert.alert("Enter valid branch count");
      return;
    }

    if (!csvFile) {
      Alert.alert("Upload CSV file first");
      return;
    }

    try {
      await uploadBranchCsv(csvFile, branchCount);

      setCsvFile(null);

      Toast.show({
        type: "success",
        text1: "Branches uploaded successfully",
      });

      onSuccess();
    } catch (error) {
      Alert.alert("Upload Failed", "Unable to upload CSV");
    }
  };

  /* ---------------- DOWNLOAD SAMPLE CSV ---------------- */

  const downloadCsv = async () => {
    try {
      const fileUri = FileSystem.documentDirectory + "sample-branch-list.csv";

      await FileSystem.downloadAsync(
        "https://dd-backend.webiknows.cloud/uploads/branches/branch_file-1749539250847-344368273.csv",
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

  /* ---------------- UI ---------------- */

  return (
    <View style={{ marginTop: 20 }}>
      <Text style={styles.label}>Upload branch list via CSV</Text>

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

      <PrimaryButton
        title={actionLoading ? "Uploading..." : "Proceed"}
        fullWidth
        loading={actionLoading}
        disabled={!csvFile || !branchCount || actionLoading}
        onPress={handleSubmit}
      />
    </View>
  );
};
/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { marginTop: 20 },

  sectionTitle: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  branchTitle: {
    fontSize: 14,
    fontFamily: fontStyle.medium,
    color: Colors.textDark,
  },

  switchText: {
    textAlign: "center",
    marginTop: 20,
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
  },

  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray100,
    backgroundColor: Colors.textLight,
    marginBottom: 16,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  hint: {
    color: Colors.brandRed,
    fontSize: Typography.small,
    marginTop: 6,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  addText: {
    marginLeft: 6,
    fontSize: Typography.body,
    color: Colors.darkGreen,
    fontFamily: fontStyle.medium,
  },

  label: {
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    marginBottom: 12,
  },

  downloadText: {
    fontSize: 13,
    color: Colors.primary,
    marginBottom: 12,
    textDecorationLine: "underline",
  },

  removeCsv: {
    color: Colors.brandRed,
    marginTop: 6,
  },
});
