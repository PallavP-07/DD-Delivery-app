import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import * as Location from "expo-location";

import { Colors, fontStyle, Radius, Typography } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { LinearGradient } from "expo-linear-gradient";
import { useAgentStore } from "../../src/store/agentStore";

const Orders = () => {
  const { getProfile, profile, loading, toggleOnlineStatus } = useAgentStore();

  useEffect(() => {
    getProfile(); // 🔥 fetch data
  }, []);

  console.log(profile);

  const isOnline = profile?.is_online === 1;
  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied");
      return null;
    }
    const location = await Location.getCurrentPositionAsync({});
    return location.coords;
  };
  const handleSOS = async () => {
    const coords = await getLocation();
    if (!coords) return;
    const payload = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      time: new Date().toISOString(),
    };
    console.log("SOS SENT:", payload);
    Alert.alert("SOS Sent", "Help request has been sent successfully");
  };

  const handleSOSPress = () => {
    Alert.alert(
      "Emergency SOS",
      "Do you want to send your location to support?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Send", onPress: handleSOS },
      ],
    );
  };
  return (
    <GradientScreen>
      <View style={styles.container}>
        {/* -------- HEADER -------- */}
        <LinearGradient
          colors={isOnline ? ["#5BB834", "#3e7d24"] : ["#9E9E9E", "#BDBDBD"]}
          style={styles.header}
        >
          <View style={styles.userRow}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Image
                source={{ uri: "https://i.pravatar.cc/1600" }}
                style={styles.avatar}
              />

              <View>
                <Text style={styles.name}>
                  {profile?.personal_info?.full_name || "User"}
                </Text>
                <Text style={styles.sub}>0 orders delivered</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.sos} onPress={handleSOSPress}>
              <Text style={styles.sosText}>SOS</Text>
            </TouchableOpacity>
          </View>

          {/* STATUS */}
          <View style={styles.switchWrapper}>
            <Switch
              value={isOnline}
              onValueChange={async (value) => {
                try {
                  await toggleOnlineStatus(value);
                } catch (err) {
                  console.log(err);
                }
              }}
              trackColor={{
                false: "#ccc",
                true: "#2E7D32",
              }}
              thumbColor={"#fff"}
            />

            <Text
              style={[styles.statusText, { color: isOnline ? "#fff" : "#333" }]}
            >
              {isOnline ? "Online" : "Offline"}
            </Text>
          </View>
        </LinearGradient>
        {/* -------- BODY -------- */}
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.content, !isOnline && styles.disabled]}>
            {/* -------- CARDS -------- */}
            <View style={styles.cardRow}>
              {/* BIG CARD */}
              <LinearGradient
                colors={["#2E7D32", "#66BB6A"]}
                style={styles.bigCard}
              >
                <View style={styles.bigCardContent}>
                  <View>
                    <Text style={styles.cardLabelWhite}>Total Deliveries</Text>
                    <Text style={styles.bigValueWhite}>0</Text>
                  </View>

                  <Image
                    source={require("../../assets/png/rider.png")}
                    style={styles.cardImage}
                  />
                </View>
              </LinearGradient>

              {/* SMALL CARDS */}
              <View style={styles.sideCards}>
                <LinearGradient
                  colors={["#ffffff", "#F1F8E9"]}
                  style={styles.smallCard}
                >
                  <View style={styles.smallCardContent}>
                    <Image
                      source={require("../../assets/png/tips.png")}
                      style={styles.smallImg}
                    />
                    <View>
                      <Text style={styles.cardLabel}>Total Tips</Text>
                      <Text style={styles.value}>₹0</Text>
                    </View>
                  </View>
                </LinearGradient>

                <LinearGradient
                  colors={["#ffffff", "#E3F2FD"]}
                  style={styles.smallCard}
                >
                  <View style={styles.smallCardContent}>
                    <Image
                      source={require("../../assets/png/wallet.png")}
                      style={styles.smallImg}
                    />
                    <View>
                      <Text style={styles.cardLabel}>Wallet Balance</Text>
                      <Text style={styles.value}>₹0</Text>
                    </View>
                  </View>
                </LinearGradient>
              </View>
            </View>
            {/* -------- ILLUSTRATION -------- */}
            <View style={styles.illustrationBox}>
              <Image
                source={
                  isOnline
                    ? require("../../assets/png/online.png")
                    : require("../../assets/png/offline.png")
                }
                style={styles.illustration}
              />

              <Text style={styles.bottomText}>
                {isOnline
                  ? "No Delivery has been assign yet"
                  : "You are offline"}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </GradientScreen>
  );
};

export default Orders;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  userRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "#fff",
  },

  name: {
    fontSize: Typography.h3,
    color: Colors.textLight,
    fontFamily: fontStyle.semiBold,
  },

  sub: {
    fontSize: Typography.small,
    color: Colors.textLight,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 16,
  },

  statusText: {
    marginLeft: 10,
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
  },

  sos: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 4,
  },

  sosText: {
    color: Colors.textLight,
    fontSize: Typography.small,
    fontFamily: fontStyle.regular,
  },
  switchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-end",
  },
  content: {
    padding: 16,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(200,200,200,0.3)",
    zIndex: 10,
  },
  disabled: {
    opacity: 0.5, // ✅ offline grey effect
  },
  cardRow: {
    flexDirection: "row",
    gap: 14,
  },

  /* BIG CARD */
  bigCard: {
    flex: 1,
    height: 170,
    borderRadius: 22,
    padding: 16,
    justifyContent: "center",

    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },

  bigCardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  /* SMALL SIDE */
  sideCards: {
    flex: 1,
    height: 170,
    justifyContent: "space-between",
    gap: 10,
  },

  smallCard: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    justifyContent: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  smallCardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  /* IMAGES */
  cardImage: {
    width: 80,
    height: 80,
    resizeMode: "contain",
  },

  smallImg: {
    width: 34,
    height: 34,
    resizeMode: "contain",
  },

  /* TEXT */
  cardLabelWhite: {
    fontSize: 13,
    color: "#E8F5E9",
    fontFamily: fontStyle.medium,
    marginBottom: 4,
  },

  bigValueWhite: {
    fontSize: 42,
    color: "#fff",
    fontFamily: fontStyle.bold,
    letterSpacing: 1,
  },

  cardLabel: {
    fontSize: 12,
    color: "#666",
    fontFamily: fontStyle.medium,
  },

  value: {
    fontSize: 20,
    color: "#1B1B1B",
    fontFamily: fontStyle.bold,
  },
  illustrationBox: {
    alignItems: "center",
    marginTop: 40,
  },

  illustration: {
    width: 260,
    height: 260,
    resizeMode: "contain",
  },

  bottomText: {
    marginTop: 16,
    fontSize: 16,
    color: "#333",
  },
});
