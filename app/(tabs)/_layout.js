import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../src/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle: {
          height: 60 + insets.bottom, // ✅ dynamic height
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 6,
          borderTopWidth: 0,
          elevation: 2,
          backgroundColor: Colors.lightBackground,
        },

        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textDark,

        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 2,
        },

        tabBarIcon: ({ color }) => {
          let iconName;

          switch (route.name) {
            case "orders":
              iconName = "receipt-outline";
              break;
            case "gigs":
              iconName = "briefcase-outline";
              break;
            case "updates":
              iconName = "notifications-outline";
              break;
            case "profile":
              iconName = "person-outline";
              break;
          }

          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="orders" options={{ title: "Orders" }} />
      <Tabs.Screen name="gigs" options={{ title: "Gigs" }} />
      <Tabs.Screen name="updates" options={{ title: "Updates" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
