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
  Dimensions,
  AppState,
} from "react-native";
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient";

import { Colors, fontStyle, Radius, Typography } from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { useAgentStore } from "../../src/store/agentStore";
import OrdersBottomSheet from "../../src/components/common/OrdersBottomSheet";
import { useRef } from "react";
import { Animated } from "react-native";
import { useRouter } from "expo-router";
import {
  requestLocationPermission,
  checkLocationEnabled,
  startLiveTracking,
  startBackgroundTracking,
  stopBackgroundTracking,
} from "../../src/service/locationService";
import LocationBlocked from "../../src/components/common/LocationBlocker";
import LottieView from "lottie-react-native";
const { width } = Dimensions.get("window");

const isSmallDevice = width < 360;
const isTablet = width >= 768;

const Orders = () => {
  const { getProfile, profile, toggleOnlineStatus } = useAgentStore();
  const [locationEnabled, setLocationEnabled] = useState(true);
  const router = useRouter();

  const activeOrders = [
    { id: "ORD001", status: "accepted" },
    { id: "ORD002", status: "picked" },
  ];

  const hasActiveOrders = activeOrders.length > 0;
  useEffect(() => {
    getProfile();
  }, []);

  const isOnline = profile?.is_online === 1;

  const handleSOS = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      const coords = location.coords;

      console.log("🚨 SOS location:", coords);

      Alert.alert("SOS Sent", "Help request sent successfully");
    } catch (e) {
      Alert.alert("Error", "Unable to fetch location");
    }
  };
  const blinkAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const sub = AppState.addEventListener("change", async (state) => {
      if (state === "active") {
        const enabled = await checkLocationEnabled();
        setLocationEnabled(enabled);
      }
    });

    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!isOnline) return;

    let subscription;

    const initLocation = async () => {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) return;

      const isEnabled = await checkLocationEnabled();
      if (!isEnabled) return;

      subscription = await startLiveTracking();

      try {
        await startBackgroundTracking();
      } catch (e) {
        console.log("❌ BG error:", e.message);
      }
    };

    initLocation();

    return () => {
      subscription?.remove();
      stopBackgroundTracking();
    };
  }, [isOnline]);
  useEffect(() => {
    if (!isOnline) return;

    const interval = setInterval(async () => {
      const enabled = await checkLocationEnabled();
      setLocationEnabled(enabled);
    }, 15000); // slower = better UX

    return () => clearInterval(interval);
  }, [isOnline]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  if (!locationEnabled) {
    return <LocationBlocked />;
  }

  return (
    <>
      <GradientScreen>
        <View style={styles.container}>
          {/* HEADER */}
          <LinearGradient
            colors={isOnline ? ["#69c243", "#56b72c"] : ["#9E9E9E", "#BDBDBD"]}
            style={styles.header}
          >
            <View style={styles.userRow}>
              <View style={styles.userInfo}>
                <Image
                  source={{ uri: "https://i.pravatar.cc/300" }}
                  style={styles.avatar}
                />
                <View>
                  <Text style={styles.name}>
                    {profile?.personal_info?.full_name || "User"}
                  </Text>
                  <Text style={styles.sub}>0 orders delivered</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.sos} onPress={handleSOS}>
                <Text style={styles.sosText}>SOS</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.switchWrapper}>
              <Switch value={isOnline} onValueChange={toggleOnlineStatus} />
              <Text style={styles.statusText}>
                {isOnline ? "Online" : "Offline"}
              </Text>
            </View>
          </LinearGradient>

          {/* BODY */}

          <View
            style={[styles.content, !isOnline && styles.disabled]}
            pointerEvents={!isOnline ? "none" : "auto"}
          >
            {/* CARDS */}
            <View style={styles.cardContainer}>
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
                    style={styles.bigImage}
                  />
                </View>
              </LinearGradient>

              {/* SMALL CARDS */}
              <View style={styles.sideCards}>
                <LinearGradient
                  colors={["#fff", "#F1F8E9"]}
                  style={styles.smallCard}
                >
                  <View style={styles.smallRow}>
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
                  colors={["#fff", "#E3F2FD"]}
                  style={styles.smallCard}
                >
                  <View style={styles.smallRow}>
                    <Image
                      source={require("../../assets/png/wallet.png")}
                      style={styles.smallImg}
                    />
                    <View>
                      <Text style={styles.cardLabel}>Wallet</Text>
                      <Text style={styles.value}>₹0</Text>
                    </View>
                  </View>
                </LinearGradient>
              </View>
            </View>

            {/* ILLUSTRATION */}
            <View style={styles.illustrationBox}>
              {/* STATE HANDLING */}
              {!isOnline ? (
                // 🔴 OFFLINE STATE
                <>
                  <Image
                    source={require("../../assets/png/offline.png")}
                    style={styles.illustration}
                  />
                  <Text style={styles.bottomText}>
                    You are offline. Go online to start receiving orders.
                  </Text>
                </>
              ) : hasActiveOrders ? (
                // 🟢 ACTIVE ORDERS
                <TouchableOpacity
                  style={styles.activeOrderBox}
                  onPress={() => router.push("/(orders)/active-orders")}
                >
                  <View style={styles.rowBetween}>
                    <Text style={styles.activeText}>
                      {activeOrders.length} Active Orders
                    </Text>

                    <Animated.View
                      style={[
                        styles.blinkDot,
                        {
                          opacity: blinkAnim,
                          transform: [{ scale: blinkAnim }],
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.subText}>
                    Tap to manage your deliveries
                  </Text>
                </TouchableOpacity>
              ) : (
                // 🟡 ONLINE BUT NO ORDERS
                <>
                  {/* <LottieView
                    source={require("../../assets/lotti-files/Radar.json")}
                    autoPlay
                    loop
                    style={{ width: 10, height: 150 }}
                  /> */}
                  <Image
                    source={require("../../assets/png/online.png")}
                    style={styles.illustration}
                  />
                  <Text style={styles.bottomText}>
                    No orders yet. Stay online, orders will appear here.
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>
      </GradientScreen>
      {isOnline && <OrdersBottomSheet />}
    </>
  );
};

export default Orders;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  avatar: {
    width: isTablet ? 60 : 48,
    height: isTablet ? 60 : 48,
    borderRadius: 50,
  },

  name: {
    fontSize: isTablet ? 20 : 16,
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  sub: {
    fontSize: 12,
    color: "#eee",
  },

  sos: {
    backgroundColor: "#ff3b30",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  lottie: {
    width: 220,
    height: 220,
    alignSelf: "center",
    zIndex: 20,
  },
  sosText: {
    color: "#fff",
    fontSize: 12,
  },

  switchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  statusText: {
    marginLeft: 8,
    color: "#fff",
  },

  scroll: {
    paddingBottom: 120,
  },

  content: {
    padding: 16,
  },

  disabled: {
    opacity: 0.5,
  },

  /* CARDS */
  cardContainer: {
    flexDirection: isSmallDevice ? "column" : "row",
    gap: 12,
    marginTop: 20,
  },

  bigCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    minHeight: 140,
  },

  bigCardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  bigImage: {
    width: isTablet ? 100 : 70,
    height: isTablet ? 100 : 70,
    resizeMode: "contain",
  },

  sideCards: {
    flex: 1,
    justifyContent: "space-between",
    gap: 10,
  },

  smallCard: {
    borderRadius: 16,
    padding: 12,
    flex: 1,
  },

  smallRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  smallImg: {
    width: 32,
    height: 32,
  },

  cardLabelWhite: {
    fontSize: 12,
    color: "#E8F5E9",
  },

  bigValueWhite: {
    fontSize: isTablet ? 40 : 32,
    color: "#fff",
    fontWeight: "bold",
  },

  cardLabel: {
    fontSize: 12,
    color: "#666",
  },

  value: {
    fontSize: 18,
    fontWeight: "bold",
  },

  illustrationBox: {
    alignItems: "center",
    marginTop: 10,
  },

  illustration: {
    width: "80%",
    height: undefined,
    aspectRatio: 1,
    resizeMode: "contain",
  },

  bottomText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },

  activeOrderBox: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    width: "100%",
    marginTop: 20,
  },

  activeText: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.primary,
  },

  subText: {
    marginTop: 6,
    color: "#666",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  blinkDot: {
    width: 20,
    height: 20,
    borderRadius: Radius.round,
    backgroundColor: Colors.primary,
  },
});
