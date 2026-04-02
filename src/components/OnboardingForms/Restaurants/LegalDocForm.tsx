import { Colors, fontStyle } from "@/theme";
import { Alert, Image, StyleSheet, ScrollView, View, Text } from "react-native";
import React, { useEffect, useState } from "react";

import UploadButton from "@/components/common/UploadFile";
import { SelectionItem } from "@/components/common/selections";
import { FloatingInput } from "@/components/common/FloatingInput";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import { Validators, FileValidators } from "@/utils/validator";
import Toast from "react-native-toast-message";

type StepFormProps = {
  onSuccess: () => void;
};

const MAX_FILE_MB = 5;

const LegalDocForm = ({ onSuccess }: StepFormProps) => {
  /* ================= STATE ================= */

  const [fssaiFile, setFssaiFile] = useState<any>(null);
  const [tradeFile, setTradeFile] = useState<any>(null);
  const [aadhaarFile, setAadhaarFile] = useState<any>(null);
  const [hygieneFile, setHygieneFile] = useState<any>(null);

  const [noFssai, setNoFssai] = useState(false);
  const [needFssaiHelp, setNeedFssaiHelp] = useState(false);
  const [noGstin, setNoGstin] = useState(false);

  const [pan, setPan] = useState("");
  const [gstin, setGstin] = useState("");

  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const { addVendorLegalDocs, actionLoading } = useOnboardingStore();

  /* ================= FILE HELPERS ================= */

  const getAsset = (file: any) =>
    Array.isArray(file?.assets) ? file.assets[0] : file;

  const getPreviewUri = (file: any) => getAsset(file)?.uri || null;
  const getFileName = (file: any) => {
    const asset = getAsset(file);
    return asset?.name || asset?.fileName || asset?.uri?.split("/").pop() || "";
  };

  const getFileSize = (file: any) => getAsset(file)?.fileSize || 0;

  const validateFileSize = (file: any) =>
    getFileSize(file) > MAX_FILE_MB * 1024 * 1024
      ? `File must be under ${MAX_FILE_MB}MB`
      : null;

  /* ================= EFFECTS ================= */

  useEffect(() => {
    if (noFssai) setFssaiFile(null);
  }, [noFssai]);

  useEffect(() => {
    if (noGstin) setGstin("");
  }, [noGstin]);

  /* ================= VALIDATION (UNCHANGED) ================= */

  const validateForm = () => {
    const e: Record<string, string | null> = {};

    const panError = Validators.pan(pan.trim());
    if (panError) e.pan = panError;

    if (!noGstin) {
      if (!gstin.trim()) e.gstin = "GSTIN is required";
      else {
        const gstError = Validators.gst(gstin.trim());
        if (gstError) e.gstin = gstError;
      }
    }

    if (!noFssai && !needFssaiHelp) {
      if (!fssaiFile) e.fssai = "Upload FSSAI certificate";
      else
        e.fssai =
          FileValidators.document(getFileName(fssaiFile)) ||
          validateFileSize(fssaiFile);
    }

    const validateDoc = (file: any, key: string, label: string) => {
      if (!file) {
        e[key] = `${label} is required`;
        return;
      }
      e[key] =
        FileValidators.document(getFileName(file)) || validateFileSize(file);
    };

    validateDoc(tradeFile, "trade", "Trade License");
    validateDoc(hygieneFile, "hygiene", "Food Hygiene Certificate");

    if (!aadhaarFile) e.aadhaar = "Aadhaar image is required";
    else
      e.aadhaar =
        FileValidators.image(getFileName(aadhaarFile)) ||
        validateFileSize(aadhaarFile);

    setErrors(e);
    return Object.values(e).every((x) => !x);
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const res = await addVendorLegalDocs({
        pan: pan.trim(),
        gstin: gstin.trim(),
        noGstin,
        fssaiFile,
        hygieneFile,
        tradeFile,
        aadhaarFile,
        noFssai,
        needFssaiHelp,
      });
      Toast.show({
        type: "success",
        text1: `${res?.message}`,
        text2: `You earned ${res?.starsEarned?.points} points ⭐`,
      });

      onSuccess();
    } catch (e: any) {
      Alert.alert(
        "Upload Failed",
        e?.response?.data?.message || "Failed to upload documents",
      );
    }
  };

  /* ================= UI ================= */

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* FSSAI */}
      <Section title="Food Safety License (FSSAI)">
        {!noFssai && (
          <>
            <Text style={styles.hintText}>PDF only • Max 5MB</Text>

            <UploadButton
              label="Upload FSSAI Certificate"
              onPick={setFssaiFile}
              fileType="pdf"
              bgColor={Colors.lightBackground}
              textColor={Colors.darkGreen}
              iconColor={Colors.darkGreen}
              iconName="document-text-outline"
            />

            {getPreviewUri(fssaiFile) && (
              <Preview uri={getPreviewUri(fssaiFile)} file={fssaiFile} />
            )}

            {errors.fssai && <ErrorText msg={errors.fssai} />}
          </>
        )}

        <SelectionItem
          type="checkbox"
          label="I don't have FSSAI Certificate"
          selected={noFssai}
          onPress={() => setNoFssai((p) => !p)}
        />

        <SelectionItem
          type="checkbox"
          label="Need help with FSSAI?"
          selected={needFssaiHelp}
          onPress={() => setNeedFssaiHelp((p) => !p)}
        />

        {needFssaiHelp && (
          <Text style={styles.helperText}>
            Our team will contact you to assist with FSSAI registration.
          </Text>
        )}
      </Section>

      {/* PAN + GST */}
      <Section title="PAN & GSTIN Details">
        <FloatingInput
          label="Business / Owner PAN"
          value={pan}
          required
          placeholder="ABCDE1234F"
          autoCapitalize="characters"
          error={errors.pan ?? undefined}
          onChange={setPan}
        />

        <Text style={styles.helperText}>Example: ABCDE1234F</Text>

        {!noGstin && (
          <>
            <FloatingInput
              label="GSTIN *"
              value={gstin}
              autoCapitalize="characters"
              editable={!noGstin}
              error={errors.gstin ?? undefined}
              onChange={setGstin}
            />
            <Text style={styles.helperText}>Example: 22ABCDE1234F1Z5</Text>
          </>
        )}

        <SelectionItem
          type="checkbox"
          label="I don't have GSTIN number"
          selected={noGstin}
          onPress={() => setNoGstin((p) => !p)}
        />
      </Section>

      {/* Trade */}
      <Section title="Trade License *">
        <Text style={styles.hintText}>
          Only PDF Allowed (max 5 MB Allowed)*
        </Text>
        <UploadButton
          label="Upload Trade License"
          onPick={setTradeFile}
          fileType="pdf"
          bgColor={Colors.lightBackground}
          textColor={Colors.darkGreen}
          iconColor={Colors.darkGreen}
          iconName="document-text-outline"
        />
        {getPreviewUri(tradeFile) && (
          <Preview uri={getPreviewUri(tradeFile)} file={tradeFile} />
        )}
        {errors.trade && <ErrorText msg={errors.trade} />}
      </Section>

      <Section title="Owner ID Proof (Aadhaar)">
        <Text style={styles.hintText}>
          Only PNG/JPG Allowed (max 5 MB Allowed)*
        </Text>
        <UploadButton
          fileType="image"
          label="Upload Aadhaar Card"
          onPick={setAadhaarFile}
          bgColor={Colors.lightBackground}
          textColor={Colors.darkGreen}
          iconColor={Colors.darkGreen}
          iconName="document-text-outline"
        />
        {getPreviewUri(aadhaarFile) && (
          <Preview uri={getPreviewUri(aadhaarFile)} file={aadhaarFile} />
        )}
        {errors.aadhaar && <ErrorText msg={errors.aadhaar} />}
      </Section>
      <Section title="Basic Food Hygiene Certificate">
        <Text style={styles.hintText}>
          Only PDF Allowed (max 5 MB Allowed)*
        </Text>
        <UploadButton
          label="Upload Certificate"
          fileType="pdf"
          onPick={setHygieneFile}
          bgColor={Colors.lightBackground}
          textColor={Colors.darkGreen}
          iconColor={Colors.darkGreen}
          iconName="document-text-outline"
        />
        {getPreviewUri(hygieneFile) && (
          <Preview uri={getPreviewUri(hygieneFile)} file={hygieneFile} />
        )}
        {errors.hygiene && <ErrorText msg={errors.hygiene} />}
      </Section>

      <PrimaryButton
        title="Save & Proceed"
        loading={actionLoading}
        fullWidth
        onPress={handleSubmit}
      />
    </ScrollView>
  );
};

export default LegalDocForm;

/* ================= SMALL UI ================= */

const Section = ({ title, children }: any) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const ErrorText = ({ msg }: any) => <Text style={styles.errorText}>{msg}</Text>;

/* ================= SMART PREVIEW ================= */

const Preview = ({ uri, file }: any) => {
  const asset = Array.isArray(file?.assets) ? file.assets[0] : file;

  const name =
    asset?.name ||
    asset?.fileName ||
    asset?.uri?.split("/").pop() ||
    "Document";

  const ext = name.split(".").pop()?.toLowerCase();

  const isImage = ["jpg", "jpeg", "png", "webp"].includes(ext);

  const shortName = name.length > 28 ? `${name.slice(0, 22)}...${ext}` : name;

  if (isImage) {
    return (
      <View style={styles.previewContainer}>
        <Image source={{ uri }} style={styles.imagePreview} />
      </View>
    );
  }

  return (
    <View style={styles.previewContainer}>
      <Text style={styles.fileIcon}>📄</Text>
      <Text style={styles.fileName} numberOfLines={1}>
        {shortName}
      </Text>
    </View>
  );
};

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { padding: 12, paddingBottom: 48 },

  section: { marginBottom: 24 },

  sectionTitle: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold,
  },

  hintText: {
    fontSize: 11,
    color: "#ef4444",
    marginBottom: 8,
  },

  helperText: {
    fontSize: 12,
    color: Colors.gray600,
    marginBottom: 12,
  },

  errorText: {
    fontSize: 12,
    color: "#ef4444",
    marginTop: 6,
  },

  previewContainer: {
    width: "100%",
    height: 120,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
  },

  imagePreview: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  fileIcon: {
    fontSize: 28,
    marginBottom: 6,
  },

  fileName: {
    fontSize: 12,
    maxWidth: "90%",
    textAlign: "center",
    fontFamily: fontStyle.medium,
  },
});
