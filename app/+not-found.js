import { View, Text, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import GradientScreen from "../src/components/layout/ScreenLayout";

export default function NotFoundScreen() {
  const router = useRouter();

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
          404 - Page Not Found
        </Text>
        <Image
          source={require("../assets/png/404_error.png")}
          style={{ width: 300, height: 300, marginTop: 20,objectFit:"contain" }}
        />

        <Pressable onPress={() => router.replace("/")}>
          <Text style={{ marginTop: 16, color: "blue" }}>Go back home</Text>
        </Pressable>
      </View>
    </GradientScreen>
  );
}
