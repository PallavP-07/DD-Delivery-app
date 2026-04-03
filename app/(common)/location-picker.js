import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import SelectionItem from "../../src/components/common/selections/SelectionItem"; // adjust path
import { Colors, Spacing, Typography, fontStyle } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { PrimaryButton } from "../../src/components/common/primaryButton";

const locations = [
  "Mira- bhayander , Thane",
  "Kalanagar, Bandra",
  "Shika nagar - Grigaon, mumbai",
  "Shatinagar-mira road, Mumbai",
  "Dahisar East, Mumbai",
  "Malad West, Mumbai",
  "Goregaon East, Mumbai",
  "Kandivali, Mumbai",
  "Borivali West, Mumbai",
  "Vasai Road, Vasai",
  "Nallasopara East, Vasai",
  "Palghar, Maharashtra",
  "Virar West, Vasai",
  "Bhayander West, Thane",
  "Maharashtra Nagar, Mumbai",
  "Kandivali East, Mumbai",
  "Malad East, Mumbai",
];

const LocationSelectionScreen = () => {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handleSelect = (index) => {
    setSelectedIndex(index); // only one selection allowed
  };

  return (
    <GradientScreen>

    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>
        Which Location You Would Prefer To Work In ?
      </Text>

      {/* Scrollable List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {locations.map((item, index) => (
          <SelectionItem
            key={index}
            label={item}
            selected={selectedIndex === index}
            onPress={() => handleSelect(index)}
          />
        ))}
      </ScrollView>
      <PrimaryButton title="Continue"  disabled={selectedIndex === null} fullWidth />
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
    marginBottom:40,
  },

  title: {
    fontSize:Typography.h3,
    fontFamily: fontStyle.semiBold,
    color: Colors.textDark,
    marginBottom:Spacing.xl,
  },

});