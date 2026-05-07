import React, { useEffect, useState, useRef, useMemo } from "react";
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
import {
  Colors,
  fontStyle,
  Radius,
  Spacing,
  Typography,
} from "../../src/theme";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { useAgentStore } from "../../src/store/agentStore";
import OrdersBottomSheet from "../../src/components/common/OrdersBottomSheet";
import { Animated } from "react-native";
import { useRouter } from "expo-router";
import * as Linking from "expo-linking";

import {
  setTrackingState,
  ensureLocationEnabled,
  checkAndRequestPermission,
} from "../../src/service/locationService";
import LocationBlocked from "../../src/components/common/LocationBlocker";
import LottieView from "lottie-react-native";
import InsuranceBanner from "../../src/components/ui/InsuranceBanner";
import { useDeliveryStore } from "../../src/store/orderStore";
import IncomingOrderModal from "../../src/components/Orders/IncomingOrderModal";
import { startOrderAlert, stopOrderAlert } from "../../src/service/orderSound";
import OnlineToggle from "../../src/components/common/CustomOnlineOfflineButton";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AppLoader from "../../src/components/common/AppLoader";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import CashLimitBanner from "../../src/components/common/CashLimitBanner";
import { agentApi } from "../../src/api/agentApi";
import Toast from "react-native-toast-message";
const { width } = Dimensions.get("window");

const isSmallDevice = width < 360;
const isTablet = width >= 768;
let lastSOS = 0;
const Orders = () => {
  const { getProfile, profile, toggleOnlineStatus } = useAgentStore();
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [hasLocationAccess, setHasLocationAccess] = useState(true);
  const { fetchActiveOrders, activeOrders } = useDeliveryStore();
  const { wallet, totalTips, fetchWallet, orderHistory, fetchOrderHistory } =
    useHistoryStore();
  const [showBanner, setShowBanner] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sendingSOS, setSendingSOS] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [localOnline, setLocalOnline] = useState(null);
  const trackingStartedRef = useRef(false);

  const lastCheckRef = useRef(0);

 useEffect(() => {
  if (
    profile?.is_online !== undefined &&
    localOnline === null
  ) {
    setLocalOnline(profile.is_online === 1);
  }
}, [profile]);

  const isOnline = localOnline;

  const isInsuranceRequired =
    profile?.personal_info?.is_insurance_required === 1;
  const isInsuranceFilled = profile?.is_health_insurance_filled === 1;

  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      try {
        await Promise.all([
          getProfile(),
          fetchActiveOrders(),
          fetchWallet(),
          fetchOrderHistory({}),
        ]);
      } catch (e) {
        console.log("Init error", e);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const hasActiveOrders = activeOrders?.length > 0;

  const socketEnabled = isOnline && !!profile?.id;
  useDeliverySocket(profile?.id, socketEnabled);

  const handleSOS = async () => {
    const now = Date.now();

    // ⛔ prevent spam (10s cooldown)
    if (sendingSOS || now - lastSOS < 10000) {
      return;
    }

    lastSOS = now;
    setSendingSOS(true);

    try {
      // ⚡ immediate feedback
      Toast.show({
        type: "info",
        text1: "Sending SOS...",
      });

      let coords = null;

      // ✅ 1. Try cached location (FAST)
      try {
        const lastLocation = await Location.getLastKnownPositionAsync();
        if (lastLocation?.coords) {
          coords = lastLocation.coords;
        }
      } catch (e) {
        console.log("LastKnownLocation failed:", e);
      }

      // ✅ 2. Fallback to fresh GPS (if needed)
      if (!coords) {
        try {
          const freshLocation = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
            timeout: 7000,
          });

          coords = freshLocation.coords;
        } catch (e) {
          console.log("Fresh GPS failed:", e);
        }
      }

      // ❌ if still no location → stop
      if (!coords) {
        throw new Error("Unable to fetch location");
      }

      const payload = {
        current_lat: coords.latitude,
        current_long: coords.longitude,
        timestamp: new Date().toISOString(), // 🧠 useful for backend
      };

      // ✅ 3. API call with retry (important)
      let response;
      try {
        response = await agentApi.addSosRequest(payload);
      } catch (err) {
        console.log("Retrying SOS...");

        // 🔁 retry once
        response = await agentApi.addSosRequest(payload);
      }

      console.log("SOS Response:", response);

      Toast.show({
        type: "success",
        text1: "SOS Sent",
        text2: response?.message || "Help request sent",
      });
    } catch (e) {
      console.log("SOS ERROR:", e);

      Toast.show({
        type: "error",
        text1: "SOS Failed",
        text2: e.message || "Please try again",
      });
    } finally {
      setSendingSOS(false);
    }
  };

  // useEffect(() => {
  //   const check = async () => {
  //     const enabled = await ensureLocationEnabled();
  //     setLocationEnabled(enabled);
  //   };
  //   check();
  //   const sub = AppState.addEventListener("change", (state) => {
  //     if (state === "active" && isOnline) {
  //       check();
  //     }
  //   });
  //   return () => {
  //     sub?.remove();
  //   };
  // }, []);

<<<<<<< HEAD

useEffect(() => {
  const handleResume = async () => {
    console.log("🔄 App resumed → safe recheck");

    
=======
  useEffect(() => {
    const handleResume = async () => {
      console.log("🔄 App resumed → safe recheck");
>>>>>>> bf4b9f51011209d53910f9200b9d4b3c3379fd1d
      const now = Date.now();
      if (now - lastCheckRef.current < 1500) return;

      lastCheckRef.current = now;

      const enabled = await ensureLocationEnabled();

      const { status } = await Location.getForegroundPermissionsAsync();
      const permission = status === "granted";

      setLocationEnabled(enabled);
      setHasLocationAccess(permission);
      setPermissionChecked(true);

<<<<<<< HEAD
  if (isOnline && permission && enabled && !trackingStartedRef.current) {
  try {
    // ✅ warm up GPS first
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    // small delay helps Android stabilize
    await new Promise((resolve) => setTimeout(resolve, 800));

    const ok = await setTrackingState(isOnline);

    trackingStartedRef.current = ok !== false;
  } catch (e) {
    console.log("❌ GPS warmup failed:", e.message);

    setHasLocationAccess(false);
  }
}
  };

  handleResume();

  const sub = AppState.addEventListener("change", (state) => {
    if (state === "active") {
      handleResume();
    }
  });

  return () => sub.remove();
}, [isOnline]);

useEffect(() => {
  if (!isOnline) {
    trackingStartedRef.current = false;
  }
}, [isOnline]);
=======
      // ✅ only start tracking if not already started
      if (isOnline && permission && enabled && !trackingStartedRef.current) {
        const ok = await setTrackingState(isOnline);
        trackingStartedRef.current = ok !== false;
      }
    };

    handleResume();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        handleResume();
      }
    });

    return () => sub.remove();
  }, [isOnline]);

  useEffect(() => {
    if (!isOnline) {
      trackingStartedRef.current = false;
    }
  }, [isOnline]);
>>>>>>> bf4b9f51011209d53910f9200b9d4b3c3379fd1d

  // useEffect(() => {
  //   if (isOnline === null) return;
  //   let mounted = true;

  //   const handleTracking = async () => {
  //     const ok = await setTrackingState(isOnline);

  //     if (mounted) {
  //       setHasLocationAccess(ok !== false);
  //       setPermissionChecked(true);
  //     }
  //   };

  //   handleTracking();

  //   return () => {
  //     mounted = false;
  //   };
  // }, [isOnline]);

  useEffect(() => {
    if (isOnline === null) return;

    const handleTracking = async () => {
      if (!isOnline) {
        trackingStartedRef.current = false;
        return;
      }

      if (trackingStartedRef.current) return; // ⛔ prevent duplicate

      const ok = await setTrackingState(isOnline);

      trackingStartedRef.current = ok !== false;
      setHasLocationAccess(ok !== false);
      setPermissionChecked(true);
    };

    handleTracking();
  }, [isOnline]);

  if (loading || isOnline === null) {
    return <AppLoader label="Loading..." />;
  }
  if (!permissionChecked) {
    return <AppLoader label="Checking Current Location..." />;
  }

if (
  permissionChecked &&
  isOnline &&
  (!hasLocationAccess || !locationEnabled)
) {
  return <LocationBlocked />;
}

  const handlePressOut = (order) => {
    router.push({
      pathname: "/(orders)/active-orders",
      params: { orderId: order.orderId, fakeOrderId: order.fakeOrderId },
    });
  };

  return (
    <>
      {loading && (
        <View style={styles.loaderOverlay}>
          <View style={styles.loaderBox}>
            <LottieView
              source={require("../../assets/lotti-files/delivery-bike.json")}
              autoPlay
              loop
              style={{ width: 80, height: 80 }}
            />
          </View>
        </View>
      )}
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
                  <Text style={styles.sub}>
                    {orderHistory?.length || 0} orders delivered
                  </Text>
                </View>
              </View>

              <TouchableOpacity style={styles.sos} onPress={handleSOS}>
                <Text style={styles.sosText}>SOS</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.switchWrapper}>
              <OnlineToggle
                isOnline={isOnline}
                onToggle={async () => {
                  const next = !localOnline;

                 if (next) {
  const hasPermission = await checkAndRequestPermission();

if (hasPermission) {
  try {
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
  } catch (e) {
    console.log("GPS warmup failed", e);
  }
}

  setHasLocationAccess(hasPermission);

  if (!hasPermission) {
    Alert.alert(
      "Permission Required",
      "Enable location access",
    );
    return;
  }

  const enabled = await ensureLocationEnabled();

  setLocationEnabled(enabled);

  if (!enabled) {
    Alert.alert(
      "Turn on GPS",
      "Please enable location services",
    );
    return;
  }

  // ✅ IMPORTANT
  setPermissionChecked(true);
}

                  setLocalOnline(next);

                  try {
                    await toggleOnlineStatus(next);
                  } catch (e) {
                    setLocalOnline(!next);
                  }
                }}
              />
            </View>
          </LinearGradient>
          {isInsuranceRequired && !isInsuranceFilled && showBanner && (
            <InsuranceBanner onClose={() => setShowBanner(false)} />
          )}
          <View style={{ paddingHorizontal: 10, marginTop: 8 }}>
            <CashLimitBanner
              current={wallet?.cash_order || 0}
              max={wallet?.cash_limit || 2000}
              onPress={() => router.push("/(profile)/my-wallet")}
            />
          </View>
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
                  <Text style={styles.cardLabelWhite}>Total Deliveries</Text>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "flex-end",
                      gap: 12,
                    }}
                  >
                    <Text style={styles.bigValueWhite}>0</Text>

                    <View style={styles.imageWrapper}>
                      <Image
                        source={require("../../assets/png/rider.png")}
                        style={styles.bigImage}
                      />
                    </View>
                  </View>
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
                      <Text style={styles.value}>₹ {totalTips || "0.00"}</Text>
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
                      <Text style={styles.value}>
                        ₹ {wallet?.balance || "0.00"}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              </View>
            </View>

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
                    style={{ flex: 1, width: "100%", marginTop: 20 }}
  contentContainerStyle={{ paddingBottom: 120 }}
  showsVerticalScrollIndicator={false}
                >
                  <Text
                    style={{
                      fontSize: Typography.body,
                      fontFamily: fontStyle.semiBold,
                      paddingHorizontal: Spacing.md,
                      marginBottom: 12,
                      color: Colors.darkGreen,
                    }}
                  >
                    Active Orders
                  </Text>
                  {activeOrders.map((order, index) => (
                    <View key={`${order.orderId}-${index}`}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => handlePressOut(order)}
                        style={{ marginBottom: 14 }}
                      >
                        <LinearGradient
                          colors={["#ffffff", "#e8f8ec"]}
                          style={styles.newCard}
                        >
                          <View style={styles.topRow}>
                            <Text style={styles.orderId}>
                              Order ID #{order.fakeOrderId}
                            </Text>

                            <View style={styles.earnBox}>
                              <Text style={styles.earnText}>
                                ₹{order?.summary?.deliveryFee}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.customer}>
                            {order.raw?.customer?.name || "Customer"}
                          </Text>

                          <View style={styles.addressRow}>
                            <Ionicons
                              name="location-outline"
                              size={16}
                              color={Colors.gray600}
                            />
                            <Text style={styles.address} numberOfLines={1}>
                              {order?.customer?.address ||
                                "Address not available"}
                            </Text>
                          </View>

                          <View style={styles.footer}>
                            <Ionicons
                              name="arrow-forward-circle"
                              size={35}
                              color={Colors.primary}
                            />
                          </View>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              ) : (
                // 🟡 ONLINE BUT NO ORDERS
                <>
                  <LottieView
                    source={require("../../assets/lotti-files/online-boy.json")}
                    autoPlay
                    loop
                    style={styles.illustrationLotti}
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
    justifyContent: "flex-end",
  },

  statusText: {
    marginLeft: 8,
    color: "#fff",
  },

  scroll: {
    paddingBottom: 120,
  },

  content: {
    paddingHorizontal: 16,
    marginTop: 4,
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

  bigCardContent: {},
  imageWrapper: {
    width: 84, // 👈 fixed container size
    height: 84,
    alignItems: "center",
    justifyContent: "center",
  },

  bigImage: {
    width: "100%", // fills wrapper
    height: "100%",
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
    fontSize: Typography.body,
    fontFamily: fontStyle.medium,
    color: Colors.darkGreen,
  },

  bigValueWhite: {
    fontSize: isTablet ? 40 : 36,
    fontFamily: fontStyle.semiBold,
    color: Colors.darkGreen,
    textAlign: "center",
    marginTop: 10,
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
   alignItems:"center",
    flex:1,
  },
  illustration: {
    width: "60%",
    height: undefined,
    aspectRatio: 1,
    resizeMode: "contain",
  },
  illustrationLotti: {
    width: 300,
    resizeMode: "cover",
    aspectRatio: 1,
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

  status: {
    color: "#2E7D32",
    fontWeight: "600",
  },

  restaurant: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "500",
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
    borderRadius: 20,

    marginHorizontal: 6,

    borderWidth: 1,
    borderColor: Colors.gray200,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderId: {
    fontSize: Typography.small,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
  },

  customer: {
    fontSize: Typography.small,
    fontFamily: fontStyle.semiBold,
    color: "#111",
  },

  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  address: {
    fontSize: Typography.small,
    color: Colors.gray600,
    flex: 1,
    textTransform: "capitalize",
  },

  earnBox: {
    backgroundColor: "#f1fff7",
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderRadius: Radius.round,
    borderWidth: 1,
    borderColor: "#bbf7d0",
    flexDirection: "row",
    gap: 4,
  },

  earnText: {
    color: Colors.darkGreen,
    fontWeight: "700",
    fontSize: 13,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(75, 144, 0, 0.12)", // 👈 ADD THIS (transparent dark overlay)
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },

  loaderBox: {
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
