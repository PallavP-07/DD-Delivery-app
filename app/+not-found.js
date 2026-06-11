import { View, Text, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import GradientScreen from "../src/components/layout/ScreenLayout";
import { useTranslation } from "react-i18next";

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
        }}
      >
        <Text style={{ fontSize: 24, fontWeight: "bold" }}>
          {t("not_found_title")}
        </Text>
        <Image
          source={require("../assets/png/404_error.png")}
          style={{ width: 300, height: 300, marginTop: 20,objectFit:"contain" }}
        />

        <Pressable onPress={() => router.replace("/")}>
          <Text style={{ marginTop: 16, color: "blue" }}>{t("go_home")}</Text>
        </Pressable>
      </View>
    </GradientScreen>
  );
}
