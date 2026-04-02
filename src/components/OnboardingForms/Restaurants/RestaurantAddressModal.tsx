import ImageUploadButton, {
  UploadImageFile,
} from "@/components/common/ImageUploadButton";
import { PrimaryButton } from "@/components/common/primaryButton";
import CommonHeader from "@/components/common/stackHeader";
import UploadButton from "@/components/common/UploadFile";
import GradientScreen from "@/components/layout/ScreenLayout";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { Colors, fontStyle } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useMemo, useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import Toast from "react-native-toast-message";
import { Spacing, Radius } from "@/theme";
import { moderateScale as ms } from "react-native-size-matters";

type UploadAudioFile = {
  uri: string;
  name: string;
  type: string;
};

export default function RestaurantAddressModal({
  visible,
  onClose,
  onSave,
}: any) {
  const [audio, setAudio] = useState<UploadAudioFile | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [images, setImages] = useState<{
    front?: UploadImageFile;
    right?: UploadImageFile;
    left?: UploadImageFile;
    kitchen?: UploadImageFile;
  }>({});
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // 2 columns always
  const GAP = Spacing.xl;
  const horizontalPadding = Spacing.xl * 2;

  const cardSize = (width - horizontalPadding - GAP) / 3;

  /* ================= AUDIO ================= */

  const pickAudio = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      type: "audio/*",
    });

    if (!res.canceled && res.assets?.length) {
      const file = res.assets[0];

      setAudio({
        uri: file.uri,
        name: file.name || `audio-${Date.now()}.mp3`,
        type: file.mimeType || "audio/mpeg",
      });
    }
  };
  const requiredKeys = ["front"];

  const isValid = useMemo(() => {
    return requiredKeys.every((k) => images?.[k]);
  }, [images]);

  const validateMedia = () => {
    if (!images.front) {
      setErrorMsg("Front side image is required");
      return false;
    }

    setErrorMsg(null);
    return true;
  };

  /* ================= SAVE ================= */

  const handleSave = () => {
    if (!validateMedia()) return;
    onSave({
      images,
      audio,
    });

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <GradientScreen>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={Colors.textLight} />
          </TouchableOpacity>
        </View>
        <BottomDrawer
          headerTitle="Restaurant address Details"
          heightPercent={0.85}
        >
          <View>
            <View style={styles.card}>
              <Text allowFontScaling={false} style={styles.label}>
                Voice Directions{" "}
                <Text allowFontScaling={false} style={styles.hint}>
                  (Optional – help riders reach you easily)
                </Text>
                <Text
                  allowFontScaling={false}
                  style={{ color: Colors.brandRed, marginBottom: 12 }}
                >
                  (Max 5 MB Allowed *)
                </Text>
              </Text>

              <UploadButton
                onPick={pickAudio}
                fileType="audio"
                label={audio ? "Audio added ✓" : "Add voice directions"}
                textColor={Colors.darkGreen}
                bgColor={Colors.lightBackground}
                iconColor={Colors.darkGreen}
                iconName="mic-outline"
              />
            </View>

            <View style={styles.section}>
              <Text allowFontScaling={false} style={styles.sectionTitle}>
                Upload Photos / Videos (Optional)
              </Text>
              <Text
                allowFontScaling={false}
                style={{ color: Colors.brandRed, marginBottom: 12 }}
              >
                (Max 5 MB Allowed each*)
              </Text>
              <View style={styles.grid}>
                {[
                  { key: "front", label: "Front" },
                  { key: "right", label: "Right" },
                  { key: "left", label: "Left" },
                  { key: "kitchen", label: "Kitchen" },
                ].map(({ key, label }) => (
                  <View
                    key={key}
                    style={{
                      width: cardSize,
                      aspectRatio: 1,
                    }}
                  >
                    <ImageUploadButton
                      label={label}
                      value={images[key as keyof typeof images]}
                      onChange={(v) => setImages((p) => ({ ...p, [key]: v }))}
                    />
                  </View>
                ))}
              </View>
            </View>
            {errorMsg && (
              <Text allowFontScaling={false} style={styles.inlineError}>
                {errorMsg}
              </Text>
            )}

            <PrimaryButton
              title="Save"
              onPress={handleSave}
              // disabled={!isValid}
              fullWidth
            />
          </View>
        </BottomDrawer>
      </GradientScreen>
      <Toast />
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },

  backBtn: {
    padding: Spacing.sm,
  },

  card: {
    backgroundColor: Colors.textLight,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  label: {
    fontSize: ms(14),
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },

  hint: {
    color: Colors.darkGreen,
    fontWeight: "500",
  },

  section: {
    marginBottom: Spacing.xl,
  },

  sectionTitle: {
    fontSize: ms(15),
    fontWeight: "600",
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },

  inlineError: {
    color: Colors.brandRed,
    fontSize: ms(14),
    marginBottom: Spacing.sm,
    textAlign: "center",
    fontFamily: fontStyle.regular,
  },
});
