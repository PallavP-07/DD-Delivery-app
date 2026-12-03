import { Image, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import GradientScreen from "../src/components/layout/ScreenLayout";
import { useTranslation } from "react-i18next";
import { Colors } from "../src/theme";
import { fs } from "../src/utils/scale";

export default function NotFoundScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <GradientScreen>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <Text style={{ fontSize: fs(24), fontWeight: "700", color: "#111827" }}>
          {t("not_found_title")}
        </Text>

        <Image
          source={require("../assets/png/404_error.png")}
          style={{ width: 280, height: 280, marginTop: 20 }}
          resizeMode="contain"
        />

        <Text
          style={{
            marginTop: 8,
            textAlign: "center",
            color: "#6B7280",
            fontSize: fs(14),
          }}
        >
          This page does not exist or your session flow was interrupted.
        </Text>

        <Pressable
          onPress={() => router.replace("/")}
          style={{
            marginTop: 20,
            backgroundColor: Colors.primary,
            paddingHorizontal: 18,
            paddingVertical: 12,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            {t("go_home")}
          </Text>
        </Pressable>
      </View>
    </GradientScreen>
  );
}
