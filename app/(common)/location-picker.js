// import React, { useState } from "react";
// import { View, Text, StyleSheet, ScrollView } from "react-native";
// import SelectionItem from "../../src/components/common/selections/SelectionItem";
// import { Colors, Spacing, Typography, fontStyle } from "../../src/theme";
// import GradientScreen from "../../src/components/layout/ScreenLayout";
// import { PrimaryButton } from "../../src/components/common/primaryButton";
// import { authApi } from "../../src/api/auth.api";
// import { useAuthStore } from "../../src/store/authStore";
// import { router } from "expo-router";

// const locations = [
//   "Mira- bhayander , Thane",
//   "Kalanagar, Bandra",
//   "Shika nagar - Girgaon, Mumbai",
//   "Shatinagar-mira road, Mumbai",
//   "Dahisar East, Mumbai",
//   "Malad West, Mumbai",
//   "Goregaon East, Mumbai",
//   "Kandivali, Mumbai",
//   "Borivali West, Mumbai",
//   "Vasai Road, Vasai",
//   "Nallasopara East, Vasai",
//   "Palghar, Maharashtra",
//   "Virar West, Vasai",
//   "Bhayander West, Thane",
//   "Maharashtra Nagar, Mumbai",
//   "Kandivali East, Mumbai",
//   "Malad East, Mumbai",
// ];

// const LocationSelectionScreen = () => {
//   const [selectedIndex, setSelectedIndex] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const user = useAuthStore((s) => s.user);
//   const refresh = useAuthStore((s) => s.refreshAppStatus);

//   const handleSubmit = async () => {
//     if (selectedIndex === null || loading) return;

//     try {
//       setLoading(true);

//       const selectedLocation = locations[selectedIndex];

//       await authApi.setPreferredArea({
//         agent_id: user?.id,
//         preferred_area: selectedLocation,
//       });

//       // 🔥 refresh app state
//       await refresh();

//       // redirect handled by Index
//       router.replace("/");
//     } catch (e) {
//       console.log(e);
//       alert("Failed to save location. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <GradientScreen>
//       <View style={styles.container}>
//         {/* TITLE */}
//         <Text style={styles.title}>
//           Which Location You Would Prefer To Work In?
//         </Text>

//         {/* LIST */}
//         <ScrollView
//           showsVerticalScrollIndicator={false}
//           contentContainerStyle={{ paddingBottom: 120 }}
//         >
//           {locations.map((item, index) => (
//             <SelectionItem
//               key={index}
//               label={item}
//               selected={selectedIndex === index}
//               onPress={() => setSelectedIndex(index)}
//             />
//           ))}
//         </ScrollView>

//         {/* BUTTON */}
//         <PrimaryButton
//           title="Continue"
//           fullWidth
//           disabled={selectedIndex === null || loading}
//           loading={loading}
//           onPress={handleSubmit}
//         />
//       </View>
//     </GradientScreen>
//   );
// };

// export default LocationSelectionScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     paddingHorizontal: 20,
//     paddingTop: 60,
//     marginBottom: 40,
//   },

//   title: {
//     fontSize: Typography.h3,
//     fontFamily: fontStyle.semiBold,
//     color: Colors.textDark,
//     marginBottom: Spacing.xl,
//   },
// });


import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import SelectionItem from "../../src/components/common/selections/SelectionItem";
import { Colors, Spacing, Typography, fontStyle } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { PrimaryButton } from "../../src/components/common/primaryButton";
import { authApi } from "../../src/api/auth.api";
import { useAuthStore } from "../../src/store/authStore";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";

const LocationSelectionScreen = () => {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState([]);
  const user = useAuthStore((s) => s.user);
  const refresh = useAuthStore((s) => s.refreshAppStatus);

  const{t} = useTranslation();

  // ✅ Fetch locations from API
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await authApi.getPreferArea();
        console.log(res.data)
        if (res?.data) {
          setLocations(res.data); // store full objects
        }
      } catch (e) {
        console.log("Failed to fetch locations", e);
      }
    };

    fetchLocations();
  }, []);

  const handleSubmit = async () => {
    if (selectedIndex === null || loading) return;

    try {
      setLoading(true);

      const selectedLocation = locations[selectedIndex];
      await authApi.setPreferredArea({
        agent_id: user?.id,
        preferred_area: String(selectedLocation.id), 
      });

      await refresh();
      router.replace("/");
    } catch (e) {
      console.log(e);
      Toast.show({
        type: "error",
        text1: "Failed to save location. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientScreen>
      <View style={styles.container}>
        <Text style={styles.title}>
          {t("select_work_location")}
        </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          {locations.map((item, index) => (
            <SelectionItem
              key={item.id}
              label={item.name} // ✅ show name from API
              selected={selectedIndex === index}
              onPress={() => setSelectedIndex(index)}
            />
          ))}
        </ScrollView>

        <PrimaryButton
          title={t("proceed")}
          fullWidth
          disabled={selectedIndex === null || loading}
          loading={loading}
          onPress={handleSubmit}
        />
      </View>
    </GradientScreen>
  );
};

export default LocationSelectionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    marginBottom: 40,
  },

  title: {
    fontSize: Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom: Spacing.xl,
  },
});