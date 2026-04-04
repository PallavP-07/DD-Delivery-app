import React, { useState, useEffect } from "react";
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
import { Colors, fontStyle } from "../../src/theme";
import { Ionicons } from "@expo/vector-icons";

const DocumentForm = () => {
  const params = useLocalSearchParams();

  const [aadharFront, setAadharFront] = useState(null);
  const [aadharBack, setAadharBack] = useState(null);
  const [pan, setPan] = useState(null);
  const [license, setLicense] = useState(null);
  const [selfie, setSelfie] = useState(null);

  /* ---------- RECEIVE SELFIE FROM CAMERA ---------- */
  useEffect(() => {
    if (params?.selfieUri && !selfie?.uri) {
      setSelfie({ uri: params.selfieUri });
    }
  }, [params?.selfieUri]);

  /* ---------- PREVIEW ---------- */
  const renderPreview = (file, onRemove) => {
    if (!file) return null;

    return (
      <View style={styles.previewBox}>
        <Image source={{ uri: file.uri }} style={styles.previewImage} />

        <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
          <Ionicons name="close" size={16} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.uploadedText}>Uploaded ✕</Text>
      </View>
    );
  };

  return (
    <GradientScreen>
      <CommonHeader onBackPress={() => router.back()} />

      <BottomDrawer heightPercent={0.86} headerTitle="Documents verification">
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* -------- AADHAR FRONT -------- */}
          <Text style={styles.title}>Owner Aadhar Front *</Text>

          {!aadharFront ? (
            <UploadButton
              label="Upload aadhar front"
              fileType="image"
              bgColor="#E6F3E3"
              textColor={Colors.primary}
              onPick={setAadharFront}
            />
          ) : (
            renderPreview(aadharFront, () => setAadharFront(null))
          )}

          {/* -------- AADHAR BACK -------- */}
          <Text style={styles.title}>Owner Aadhar Back *</Text>

          {!aadharBack ? (
            <UploadButton
              label="Upload aadhar back"
              fileType="image"
              bgColor="#E6F3E3"
              textColor={Colors.primary}
              onPick={setAadharBack}
            />
          ) : (
            renderPreview(aadharBack, () => setAadharBack(null))
          )}

          {/* -------- PAN -------- */}
          <Text style={styles.title}>Owner PAN Card *</Text>

          {!pan ? (
            <UploadButton
              label="Upload PAN card"
              fileType="image"
              bgColor="#E6F3E3"
              textColor={Colors.primary}
              onPick={setPan}
            />
          ) : (
            renderPreview(pan, () => setPan(null))
          )}

          {/* -------- LICENSE -------- */}
          <Text style={styles.title}>Add Driving License</Text>
          <Text style={styles.sub}>Optional for cycle delivery partners</Text>

          {!license ? (
            <UploadButton
              label="Upload license"
              fileType="image"
              bgColor="#E6F3E3"
              textColor={Colors.primary}
              onPick={setLicense}
            />
          ) : (
            renderPreview(license, () => setLicense(null))
          )}

          {/* -------- SELFIE -------- */}
          <Text style={styles.title}>
            Upload a live selfie for verification
          </Text>

          <TouchableOpacity
            style={styles.selfieBox}
            onPress={() => router.push("/(onboard)/camera")}
          >
            {selfie ? (
              <Image source={{ uri: selfie.uri }} style={styles.selfieImg} />
            ) : (
              <>
                <Ionicons name="person-circle-outline" size={40} color="#aaa" />
                <Text style={styles.uploadText}>Upload Photo</Text>
              </>
            )}
          </TouchableOpacity>

          {/* -------- BUTTON -------- */}
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Save & Proceed</Text>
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
    fontSize: 16,
    fontFamily: fontStyle.medium,
    marginTop: 16,
    color: "#000",
  },
  sub: {
    fontSize: 12,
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
    borderColor: "#ccc",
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
    fontSize: 16,
    fontFamily: fontStyle.medium,
  },
});
