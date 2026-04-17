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
import { Colors, fontStyle, Radius, Spacing, Typography } from "../../src/theme";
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
import IncomingOrderModal from "../../src/components/Orders/IncomingOrderModal";
import { startOrderAlert, stopOrderAlert } from "../../src/service/orderSound";
import OnlineToggle from "../../src/components/common/CustomOnlineOfflineButton";
const { width } = Dimensions.get("window");

const isSmallDevice = width < 360;
const isTablet = width >= 768;

const Orders = () => {
  const { getProfile, profile, toggleOnlineStatus, updateCurrentLocation } =
    useAgentStore();
  const [locationEnabled, setLocationEnabled] = useState(true);
  const { currentLocation } = useLocationStore();
  const {fetchActiveOrders,activeOrders}= useDeliveryStore()
  const [showBanner, setShowBanner] = useState(true);

  //insuranch realated thing//

  const isInsuranceRequired =
    profile?.personal_info?.is_insurance_required === 1;
  const isInsuranceFilled = profile?.is_health_insurance_filled === 1;

  const router = useRouter();

  useEffect(() => {
    getProfile();
    fetchActiveOrders()
  }, []);

  const lastSentRef = useRef({
    time: 0,
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    if (!currentLocation || !isOnline) return;

    const now = Date.now();
    const last = lastSentRef.current;

    const MIN_TIME = 5000; // 5 sec
    const MIN_DISTANCE = 0.0002; // ~20 meters

    const timePassed = now - last.time > MIN_TIME;

    const hasMoved =
      last.latitude && last.longitude
        ? Math.abs(currentLocation.latitude - last.latitude) > MIN_DISTANCE ||
          Math.abs(currentLocation.longitude - last.longitude) > MIN_DISTANCE
        : true; // first time always send

    if (timePassed && hasMoved) {
      // updateCurrentLocation({
      //   latitude: currentLocation.latitude,
      //   longitude: currentLocation.longitude,
      // });

      lastSentRef.current = {
        time: now,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      };

      console.log("📍 Location sent");
    }
  }, [currentLocation, isOnline]);

  
  const hasActiveOrders = activeOrders.length > 0;
  const isOnline = profile?.is_online === 1;
  useDeliverySocket(profile?.id, isOnline, currentLocation);

  //sos request send thing///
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

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = (order) => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();

    router.push({
      pathname: "/(orders)/active-orders",
      params: { order: JSON.stringify(order) },
    });
  };

  console.log(activeOrders,"sdsjdjsdshd")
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
                  source={{ uri: "https://i.pravatar.cc/300/" }}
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
              {/* <Switch value={isOnline} onValueChange={toggleOnlineStatus} />
              <Text style={styles.statusText}>
                {isOnline ? "Online" : "Offline"}
              </Text> */}
<OnlineToggle
  isOnline={isOnline}
  onToggle={() => toggleOnlineStatus(!isOnline)}
/>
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
                 colors={["#fff", "#E3F2FD"]}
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

            {/* <TouchableOpacity onPress={startOrderAlert}>
              <Text>Play Sound</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={stopOrderAlert}>
              <Text>Stop Sound</Text>
            </TouchableOpacity> */}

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
                  <Text style={{fontSize:Typography.body,fontFamily:fontStyle.semiBold,paddingHorizontal:Spacing.md,marginVertical:Spacing.md,color:Colors.darkGreen}}>Active Orders</Text>
                  {activeOrders.map((order, index) => (
                    <Animated.View
                      key={`${order.orderId}-${index}`}
                      style={{ transform: [{ scale: scaleAnim }] }}
                    >
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPressIn={handlePressIn}
                        onPressOut={() => handlePressOut(order)}
                        style={{ marginBottom: 14 }}
                      >
                        <LinearGradient
                          colors={["#ffffff", "#e3fdced5"]}
                          style={styles.newCard}
                        >
                          {/* TOP ROW */}
                          <View style={styles.rowBetween}>
                            <Text style={styles.orderId}>
                              Order ID #{order.orderId}
                            </Text>

                            <View style={styles.earnBox}>
                              <Text style={styles.earnText}>
                                ₹{order.summary.deliveryFee}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.restaurant}>
                            {order.raw?.customer.name || "Restaurant"}
                          </Text>

                          <Text style={styles.address}>
                            📍 {order?.raw.vendor.address}
                          </Text>

                          {/* FOOTER */}
                          <View style={styles.rowBetween}>
                            <Text style={styles.arrow}></Text>
                            <Text style={styles.tapHint}>View Details </Text>
                          </View>
                        </LinearGradient>
                      </TouchableOpacity>
                    </Animated.View>
                  ))}
                </ScrollView>
              ) : (
                // 🟡 ONLINE BUT NO ORDERS
                <>
                  <LottieView
                    source={require("../../assets/lotti-files/online-boy.json")}
                    autoPlay
                    loop
                    style={{ width: 340, height: 340 }}
                  />
                  {/* <Image
                    source={require("../../assets/png/online.png")}
                    style={styles.illustration}
                  /> */}
                  <Text style={styles.bottomText}>
                    No orders yet. Stay online, orders will appear here.
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>
      </GradientScreen>
      <IncomingOrderModal />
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
    justifyContent:"flex-end"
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
    fontSize:Typography.small,
    fontFamily:fontStyle.medium,
    color: Colors.darkGreen,
  },

  bigValueWhite: {
    fontSize: isTablet ? 40 : 36,
    fontFamily:fontStyle.semiBold,
    color: Colors.darkGreen,
    textAlign:"center",
    marginTop:10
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
    fontFamily: fontStyle.semiBold,
    fontSize: Typography.small,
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

  newCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e0f2e9",
  },

  earnBox: {
    backgroundColor: Colors.darkGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },

  earnText: {
    color: Colors.textLight,
    fontFamily: fontStyle.regular,
    fontSize: 12,
  },

  tapHint: {
    fontSize: Typography.tiny,
    color: Colors.darkGreen,
    marginTop: 10,
    textAlign: "right",
    backgroundColor: Colors.green100,
    padding: 5,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 6,
  },
});
