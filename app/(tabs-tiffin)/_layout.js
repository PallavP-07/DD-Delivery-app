import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../src/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import AgentRouteGuard from "../../src/components/layout/AgentRouteGuard";
import { fs } from "../../src/utils/scale";

export default function TiffinTabLayout() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  console.log("🔥 TIFFIN TAB LAYOUT MOUNTED");

  const TAB_CONFIG = {
    orders: { icon: "receipt-outline", label: t("tab_orders") },
    earning: { icon: "wallet-outline", label: t("tab_earnings") },
    updates: { icon: "notifications-outline", label: t("tab_updates") },
    profile: { icon: "person-outline", label: t("tab_profile") },
  };

  return (
    <AgentRouteGuard expectedType="tiffin">
      <Tabs
        initialRouteName="orders"
        screenOptions={({ route }) => ({
          headerShown: false,

          tabBarStyle: {
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom || 8,
            paddingTop: 6,
            borderTopWidth: 0,
            elevation: 2,
            backgroundColor: Colors.lightBackground,
          },

          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textDark,

          tabBarLabelStyle: {
            fontSize: fs(12),
            marginBottom: 2,
          },

          tabBarIcon: ({ color }) => {
            const iconName = TAB_CONFIG[route.name]?.icon || "ellipse-outline";

            return <Ionicons name={iconName} size={24} color={color} />;
          },
        })}
      >
        {Object.keys(TAB_CONFIG).map((key) => (
          <Tabs.Screen
            key={key}
            name={key}
            options={{
              title: TAB_CONFIG[key].label,
            }}
          />
        ))}
      </Tabs>
    </AgentRouteGuard>
  );
}
