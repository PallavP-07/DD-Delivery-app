import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import * as Linking from "expo-linking";
import { Colors } from "../../theme";

export default function LocationBlocked() {
  const openSettings = () => {
    Linking.openSettings();
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../../../assets/png/lost-location.png")} // 👈 your image
        style={styles.image}
      />

      <Text style={styles.title}>Location is turned off</Text>

      <Text style={styles.sub}>
        Please enable location to continue using the app
      </Text>

      <TouchableOpacity style={styles.button} onPress={openSettings}>
        <Text style={styles.buttonText}>Turn On Location</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: Colors.lightBackground,
  },

  image: {
    width: 180,
    height: 180,
    resizeMode: "contain",
    marginBottom: 20,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
  },

  sub: {
    marginTop: 8,
    textAlign: "center",
    color: Colors.darkGreen,
  },

  button: {
    marginTop: 20,
    backgroundColor: "#4caf50",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
