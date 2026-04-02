import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Image, Alert } from "react-native";

import { Colors, fontStyle, Typography } from "@/theme";
import UploadButton from "@/components/common/UploadFile";
import { PrimaryButton } from "@/components/common/primaryButton";
import { useOnboardingStore } from "@/store/onboarding.store";
import Toast from "react-native-toast-message";

type StepFormProps = {
  onSuccess: () => void;
};

const BrandingForm = ({ onSuccess }: StepFormProps) => {
  const [logo, setLogo] = useState<any>(null);

  const {
    addVendorBranding,
    actionLoading,
    brandingLogo,
    getVendorBrandingStatus,
  } = useOnboardingStore();

  /* ---------------- FETCH EXISTING BRANDING ---------------- */
  useEffect(() => {
    getVendorBrandingStatus();
  }, [getVendorBrandingStatus]);

  /* ---------------- NORMALIZE IMAGE URI ---------------- */
  const previewUri = useMemo(() => {
    if (logo?.uri) return logo.uri;
    if (logo?.assets?.[0]?.uri) return logo.assets[0].uri;
    if (typeof logo === "string") return logo;
    if (brandingLogo) return brandingLogo;
    return null;
  }, [logo, brandingLogo]);

  /* ---------------- NORMALIZE FILE SIZE ---------------- */
  const fileSize = useMemo(() => {
    if (logo?.size) return logo.size;
    if (logo?.assets?.[0]?.fileSize) return logo.assets[0].fileSize;
    return null;
  }, [logo]);

  /* ---------------- SUBMIT ---------------- */

  // In handleProceed - pass normalized asset
  const handleProceed = async () => {
    if (!previewUri) {
      Alert.alert("Error", "Please upload your brand logo");
      return;
    }

    if (fileSize && fileSize > 10 * 1024 * 1024) {
      // Match backend 10MB
      Alert.alert("Error", "Please select an image under 10MB");
      return;
    }

    try {
      // Always pass the logo object (new or existing)
      const res = await addVendorBranding(logo || { uri: previewUri });
      Toast.show({
        type: "success",
        text1: `${res?.message}`,
        // text2: `You earned ${res?.starsEarned?.points} points ⭐`,
      });
      onSuccess();
    } catch (e: any) {
      console.log(e.message);
      Alert.alert("Upload Failed", e?.message || "Failed to upload brand logo");
    }
  };

  /* -------------------- RENDER -------------------- */
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Upload Your Brand Outlet Logo</Text>
        <Text style={styles.subtitle}>Upload your logo for maximum reach</Text>

        <UploadButton
          label="Upload here"
          bgColor={Colors.lightBackground}
          iconName="camera-outline"
          iconColor={Colors.primary}
          onPick={setLogo}
          fileType="image"
          textColor={Colors.primary}
        />

        {/* -------- IMAGE PREVIEW -------- */}
        {previewUri && (
          <Image source={{ uri: previewUri }} style={styles.preview} />
        )}
      </View>

      {/* ---------------- SUBMIT ---------------- */}
      <PrimaryButton
        title="Proceed"
        fullWidth
        loading={actionLoading}
        disabled={!previewUri}
        onPress={handleProceed}
        style={styles.button}
      />
    </ScrollView>
  );
};

export default BrandingForm;

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "space-between",
    backgroundColor: Colors.textLight,
  },
  card: {
    backgroundColor: Colors.textLight,
    borderRadius: 16,
    marginTop: 16,
  },
  title: {
    fontSize: Typography.h2,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginVertical: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fontStyle.regular,
    color: Colors.gray600,
    marginBottom: 16,
  },
  button: {
    marginTop: 30,
  },
  preview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginVertical: 10,
    resizeMode: "contain",
    backgroundColor: Colors.gray100,
  },
});
