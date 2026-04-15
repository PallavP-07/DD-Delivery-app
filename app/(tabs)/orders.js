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
import { useDeliverySocket } from "../../src/service/socket";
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
import { useLocationStore } from "../../src/store/locationStore";
import InsuranceBanner from "../../src/components/ui/InsuranceBanner";
import { useDeliveryStore } from "../../src/store/orderStore";
import OrderAlertBar from "../../src/components/Orders/OrderAlertBar.";
const { width } = Dimensions.get("window");

const isSmallDevice = width < 360;
const isTablet = width >= 768;

const Orders = () => {
  const { getProfile, profile, toggleOnlineStatus, updateCurrentLocation } =
    useAgentStore();
  const [locationEnabled, setLocationEnabled] = useState(true);
  const { currentLocation } = useLocationStore();
  const { fetchActiveOrders, orders } = useDeliveryStore();
  const [showBanner, setShowBanner] = useState(true);

  const isInsuranceRequired =
    profile?.personal_info?.is_insurance_required === 1;

  const isInsuranceFilled = profile?.is_health_insurance_filled === 1;

  const router = useRouter();

  useEffect(() => {
    getProfile();

    if (!orders || orders.length === 0) {
      fetchActiveOrders();
    }
  }, []);
  const lastLocationRef = useRef(null);

  useEffect(() => {
    if (!currentLocation) return;

    const last = lastLocationRef.current;

    if (
      !last ||
      Math.abs(last.latitude - currentLocation.latitude) > 0.0001 ||
      Math.abs(last.longitude - currentLocation.longitude) > 0.0001
    ) {
      // updateCurrentLocation({
      //   latitude: currentLocation.latitude,
      //   longitude: currentLocation.longitude,
      // });

      lastLocationRef.current = currentLocation;
    }
  }, [currentLocation]);
  const activeOrders = (orders || []).filter((o) => o.status !== "pending");
  const hasActiveOrders = activeOrders.length > 0;
  const isOnline = profile?.is_online === 1;
  useDeliverySocket(profile?.id, isOnline, currentLocation);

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
  console.log(orders);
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
          {isInsuranceRequired && !isInsuranceFilled && showBanner && (
            <InsuranceBanner onClose={() => setShowBanner(false)} />
          )}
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
                <ScrollView
                  style={{ width: "100%", marginTop: 20 }}
                  showsVerticalScrollIndicator={false}
                >
                  {activeOrders.map((order, index) => (
                    <TouchableOpacity
                      key={order.orderId}
                      style={styles.orderCard}
                      onPress={() =>
                        router.push({
                          pathname: "/(orders)/active-orders",
                          params: { order: JSON.stringify(order) },
                        })
                      }
                    >
                      <View style={styles.rowBetween}>
                        <Text style={styles.orderId}>
                          Order #{order.orderId}
                        </Text>

                        <Text style={styles.status}>{order.status}</Text>
                      </View>

                      <Text style={styles.restaurant}>
                        {order.raw?.restaurant || "Restaurant"}
                      </Text>

                      <Text style={styles.address}>📍 {order.address}</Text>

                      <View style={styles.rowBetween}>
                        <Text style={styles.price}>₹{order.total}</Text>

                        <Text style={styles.time}>
                          ⏱ {order.raw?.preparation_time || "--"} mins
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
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
        <OrderAlertBar />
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
    marginTop: 10,
  },

  bigCard: {
    flex: 1,
    borderRadius: 10,
    padding: 16,
    minHeight: 140,
  },

  bigCardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  bigImage: {
    width: isTablet ? 100 : 80,
    height: isTablet ? 100 : 80,
    resizeMode: "contain",
  },

  sideCards: {
    flex: 1,
    justifyContent: "space-between",
    gap: 10,
  },

  smallCard: {
    borderRadius: 10,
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
    fontSize: 14,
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
  },
  illustration: {
    width: "60%",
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
  orderCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  orderId: {
    fontWeight: "bold",
    fontSize: 16,
  },

  status: {
    color: "#2E7D32",
    fontWeight: "600",
  },

  restaurant: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "500",
  },

  address: {
    marginTop: 4,
    fontSize: 12,
    color: "#666",
  },

  price: {
    marginTop: 8,
    fontWeight: "bold",
    fontSize: 16,
  },

  time: {
    marginTop: 8,
    fontSize: 12,
    color: "#666",
  },
});
