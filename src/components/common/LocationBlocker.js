import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";

import * as Linking from "expo-linking";

import { Colors } from "../../theme";
import { fs } from "../../utils/scale";

export default function LocationBlocked({
  permissionBlocked = false,
  gpsDisabled = false,
}) {
  const openSettings = () => {
    Linking.openSettings();
  };

  const title = permissionBlocked
    ? "Location Permission Required"
    : gpsDisabled
    ? "Location Services Disabled"
    : "Location Access Required";

  const description = permissionBlocked
    ? `Dear Delivery collects location data for:
• live rider tracking
• nearby order assignment
• delivery navigation
• order status updates

Please allow location permission from settings to continue deliveries.`
    : gpsDisabled
    ? `Please turn on GPS/location services to continue receiving delivery orders and live tracking updates.`
    : `Location access is required for rider tracking and nearby delivery assignment.`;

  return (
    <View style={styles.container}>
      <Image
        source={require("../../../assets/png/lost-location.png")}
        style={styles.image}
      />

      <Text style={styles.title}>
        {title}
      </Text>

      <Text style={styles.sub}>
        {description}
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={openSettings}
      >
        <Text style={styles.buttonText}>
          {permissionBlocked
            ? "Open Settings"
            : "Enable Location"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: Colors.lightBackground,
  },

  image: {
    width: 200,
    height: 200,
    resizeMode: "contain",
    marginBottom: 24,
  },

  title: {
    fontSize: fs(22),
    fontWeight: "700",
    color: "#111",
    marginBottom: 14,
    textAlign: "center",
  },

  sub: {
    fontSize: fs(15),
    lineHeight: 24,
    textAlign: "center",
    color: Colors.darkGreen,
  },

  button: {
    marginTop: 28,
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    paddingHorizontal: 26,
    borderRadius: 14,
    minWidth: 180,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: fs(15),
  },
});