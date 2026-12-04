import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";
import BottomDrawer from "../../src/components/ui/BottomDrawer";
import UploadButton from "../../src/components/common/UploadFile";

import { router, useLocalSearchParams } from "expo-router";
import { useOnboardingStore } from "../../src/store/onboardingStore";
import Toast from "react-native-toast-message";
import { Colors, fontStyle } from "../../src/theme";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { fs } from "../../src/utils/scale";

const MAX_SIZE = 5 * 1024 * 1024;

const DocumentForm = () => {
  const params = useLocalSearchParams();

  const {
    documentFiles,
    setDocumentFile,
    uploadDocuments,
    loading,
    resetDocumentFiles,
  } = useOnboardingStore();
  const { t } = useTranslation();

  const { aadharFront, aadharBack, pan, license, selfie } = documentFiles;

  /* ---------- HANDLE SELFIE RETURN ---------- */
  useEffect(() => {
    if (params?.selfieUri) {
      setDocumentFile("selfie", { uri: params.selfieUri });

      // 🔥 prevent stale param reuse
      router.setParams({ selfieUri: undefined });
    }
  }, [params?.selfieUri]);

  /* ---------- FILE VALIDATION ---------- */
  const validateFile = (file, name) => {
    if (!file) return `${name} is required`;

    const size = file?.fileSize || file?.size;

    if (size && size > MAX_SIZE) {
      return `${name} must be less than 5MB`;
    }

    return null;
  };

  const validateAll = () => {
    const checks = [
      validateFile(aadharFront, "Aadhar Front"),
      validateFile(aadharBack, "Aadhar Back"),
      validateFile(pan, "PAN Card"),
      validateFile(selfie, "Selfie"),
    ];

    return checks.find((e) => e !== null) || null;
  };

  /* ---------- FORM DATA ---------- */
  const createFormData = () => {
    const formData = new FormData();

    const append = (key, file) => {
      if (!file?.uri) return;

      formData.append(key, {
        uri: file.uri,
        name: file.name || `${key}.jpg`,
        type: file.type || "image/jpeg",
      });
    };

    append("aadhaar_front", aadharFront);
    append("aadhaar_back", aadharBack);
    append("pan_card", pan);
    append("person_image", selfie);

    if (license) append("driving_licence", license);

    return formData;
  };

  /* ---------- SUBMIT ---------- */
  const handleSubmit = async () => {
    const error = validateAll();

    if (error) {
      Toast.show({ type: "error", text1: error });
      return;
    }

    try {
      const formData = createFormData();
      await uploadDocuments(formData);

      Toast.show({
        type: "success",
        text1: `${t("documents_uploaded_success")}`,
      });

      setTimeout(() => {
        resetDocumentFiles();
      }, 300);
      router.replace("/");
    } catch (e) {
      Toast.show({
        type: "error",
        text1:
          e?.response?.data?.message || e?.message || `${t("upload_failed")}`,
      });
    }
  };

  /* ---------- PREVIEW ---------- */
  const renderPreview = (file, key) => (
    <View style={styles.previewBox}>
      <Image source={{ uri: file.uri }} style={styles.previewImage} />

      <TouchableOpacity
        style={styles.removeBtn}
        onPress={() => setDocumentFile(key, null)}
      >
        <Ionicons name="close" size={16} color="#fff" />
      </TouchableOpacity>

      <Text style={styles.uploadedText}>Uploaded ✕</Text>
    </View>
  );

  const isDisabled = !aadharFront || !aadharBack || !pan || !selfie || loading;

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer
        heightPercent={0.86}
        headerTitle={t("document_verification")}
      >
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <Text style={styles.hint}>{t("max_file_size", { size: 5 })}</Text>

          {/* ---------- AADHAR FRONT ---------- */}
          <Text style={styles.title}>
            {t("aadhar_front")}{" "}
            <Text style={{ color: Colors.brandRed, fontSize: fs(16) }}>*</Text>
          </Text>
          {!aadharFront ? (
            <UploadButton
              bgColor={Colors.lightBackground}
              textColor={Colors.primary}
              iconColor={Colors.primary}
              iconName="camera"
              fileType="image"
              maxSizeMB={5}
              onPick={(file) => setDocumentFile("aadharFront", file)}
            />
          ) : (
            renderPreview(aadharFront, "aadharFront")
          )}

          {/* ---------- AADHAR BACK ---------- */}
          <Text style={styles.title}>
            {t("aadhar_back")}{" "}
            <Text style={{ color: Colors.brandRed, fontSize: fs(16) }}>*</Text>
          </Text>
          {!aadharBack ? (
            <UploadButton
              bgColor={Colors.lightBackground}
              textColor={Colors.primary}
              iconColor={Colors.primary}
              iconName="camera"
              fileType="image"
              maxSizeMB={5}
              onPick={(file) => setDocumentFile("aadharBack", file)}
            />
          ) : (
            renderPreview(aadharBack, "aadharBack")
          )}

          {/* ---------- PAN ---------- */}
          <Text style={styles.title}>
            {t("pan_card")}{" "}
            <Text style={{ color: Colors.brandRed, fontSize: fs(16) }}>*</Text>
          </Text>
          {!pan ? (
            <UploadButton
              bgColor={Colors.lightBackground}
              textColor={Colors.primary}
              iconColor={Colors.primary}
              iconName="camera"
              fileType="image"
              maxSizeMB={5}
              onPick={(file) => setDocumentFile("pan", file)}
            />
          ) : (
            renderPreview(pan, "pan")
          )}

          {/* ---------- LICENSE ---------- */}
          <Text style={styles.title}>{t("driving_license_optional")}</Text>
          {!license ? (
            <UploadButton
              bgColor={Colors.lightBackground}
              textColor={Colors.primary}
              iconColor={Colors.primary}
              iconName="camera"
              fileType="image"
              maxSizeMB={5}
              onPick={(file) => setDocumentFile("license", file)}
            />
          ) : (
            renderPreview(license, "license")
          )}

          {/* ---------- SELFIE ---------- */}
          <Text style={styles.title}>
            {t("selfie")}{" "}
            <Text style={{ color: Colors.brandRed, fontSize: fs(16) }}>*</Text>
          </Text>
          <TouchableOpacity
            style={styles.selfieBox}
            onPress={() => router.push("/(onboard)/camera")}
          >
            {selfie ? (
              <Image source={{ uri: selfie.uri }} style={styles.selfieImg} />
            ) : (
              <>
                <Ionicons
                  name="person"
                  style={{ marginBottom: 10 }}
                  size={25}
                  color={Colors.primary}
                />
                <Text>{t("click_to_upload")}</Text>
              </>
            )}
          </TouchableOpacity>

          {/* ---------- SUBMIT ---------- */}
          <TouchableOpacity
            style={[styles.button, isDisabled && { opacity: 0.5 }]}
            disabled={isDisabled}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>
              {loading ? t("uploading") : t("save_proceed")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default DocumentForm;
/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  title: {
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
    marginTop: 16,
    color: "#000",
  },
  sub: {
    fontSize: fs(12),
    color: "#888",
    marginBottom: 6,
  },
  previewBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#ccc",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginVertical: 8,
  },
  previewImage: {
    width: 160,
    height: 100,
    borderRadius: 8,
  },
  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 20,
    padding: 4,
  },
  uploadedText: {
    color: "red",
    marginTop: 8,
  },
  selfieBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: Colors.primary,
    borderRadius: 12,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  selfieImg: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },
  uploadText: {
    color: Colors.primary,
    marginTop: 4,
  },
  button: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  buttonText: {
    color: "#fff",
    fontSize: fs(16),
    fontFamily: fontStyle.medium,
  },
});
