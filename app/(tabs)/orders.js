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
  FlatList,
} from "react-native";
import * as Location from "expo-location";
import { LinearGradient } from "expo-linear-gradient";
import {
  sendLocationUpdate,
  useDeliverySocket,
} from "../../src/service/socket";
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
  ensureTrackingAlive,
  isTrackingRunning,
} from "../../src/service/locationService";
import LocationBlocked from "../../src/components/common/LocationBlocker";
import LottieView from "lottie-react-native";
import InsuranceBanner from "../../src/components/ui/InsuranceBanner";
import { useDeliveryStore } from "../../src/store/orderStore";
import IncomingOrderModal from "../../src/components/Orders/IncomingOrderModal";
import OnlineToggle from "../../src/components/common/CustomOnlineOfflineButton";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AppLoader from "../../src/components/common/AppLoader";
import { useHistoryStore } from "../../src/store/orderHistoryStore";
import CashLimitBanner from "../../src/components/common/CashLimitBanner";
import { agentApi } from "../../src/api/agentApi";
import Toast from "react-native-toast-message";
import LocationDisclosureModal from "../../src/components/location/LocationDisclosureModal";
import ActiveOrderCard from "../../src/components/Orders/ActiveOrderCard";
import ConfirmModal from "../../src/components/ui/ConfirmModel";
import { useLocationStore } from "../../src/store/locationStore";
const { width } = Dimensions.get("window");

const isSmallDevice = width < 360;
const isTablet = width >= 768;
let lastSOS = 0;
const Orders = () => {
  const { getProfile, profile, toggleOnlineStatus } = useAgentStore();
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [hasLocationAccess, setHasLocationAccess] = useState(true);
  const [changingStatus, setChangingStatus] = useState(false);
  const activeOrders = useDeliveryStore((state) => state.activeOrders);
  const currentLocation = useLocationStore((s) => s.currentLocation);
  const fetchActiveOrders = useDeliveryStore(
    (state) => state.fetchActiveOrders,
  );
  const { wallet, totalTips, fetchWallet, orderHistory, fetchOrderHistory } =
    useHistoryStore();
  const [showBanner, setShowBanner] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sendingSOS, setSendingSOS] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [localOnline, setLocalOnline] = useState(null);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [locationModal, setLocationModal] = useState(false);

  const lastCheckRef = useRef(0);
  useEffect(() => {
    const syncOnlineState = async () => {
      if (profile?.is_online === 1) {
        const running = await isTrackingRunning();

        if (!running) {
          await toggleOnlineStatus(false);
          setLocalOnline(false);
          return;
        }

        setLocalOnline(true);
        return;
      }

      setLocalOnline(false);
    };

    syncOnlineState();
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
  useDeliverySocket(socketEnabled);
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

  useEffect(() => {
    const handleResume = async () => {
      try {
        const now = Date.now();

        if (now - lastCheckRef.current < 3000) {
          return;
        }

        lastCheckRef.current = now;

        // GPS enabled
        const enabled = await ensureLocationEnabled();

        // permission
        const fg = await Location.getForegroundPermissionsAsync();

        const bg = await Location.getBackgroundPermissionsAsync();

        const granted = fg.granted && bg.granted;

        setLocationEnabled(enabled);
        setHasLocationAccess(granted);
        setPermissionChecked(true);

        if (isOnline && granted && enabled) {
          const running = await isTrackingRunning();

          if (!running) {
            console.log("⚠️ Tracking not running. Restarting...");
            const restarted = await setTrackingState(true);

            if (!restarted) {
              await toggleOnlineStatus(false);

              setLocalOnline(false);
            }
          }
        }
      } catch (e) {
        console.log("Resume check error:", e);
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
    if (!permissionChecked) return;
    if (isOnline !== true || locationModal) {
      return;
    }
    if (!hasLocationAccess || !locationEnabled) {
      (async () => {
        console.log("⚠️ Auto offline due to location issue");

        setLocationModal(true);
        try {
          await toggleOnlineStatus(false);
        } finally {
          await setTrackingState(false);
          setLocalOnline(false);
        }
      })();
    }
  }, [permissionChecked, isOnline, hasLocationAccess, locationEnabled]);
  useEffect(() => {
    if (!isOnline) {
      return;
    }

    const interval = setInterval(() => {
      ensureTrackingAlive(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [isOnline]);
  // if (
  //   isOnline &&
  //   (!hasLocationAccess || !locationEnabled)
  // ) {
  //   setLocalOnline(false);

  //   return (
  //     <LocationBlocked
  //       permissionBlocked={!hasLocationAccess}
  //       gpsDisabled={!locationEnabled}
  //     />
  //   );
  // }

  const continueLocationFlow = async () => {
    try {
      setShowDisclosure(false);
      setLoading(true);

      const permission = await checkAndRequestPermission();
      console.log("PERMISSION RESULT:", JSON.stringify(permission, null, 2));

      setHasLocationAccess(permission.granted);

      // denied
      if (!permission.granted) {
        if (permission.blocked) {
          Alert.alert(
            "Permission Required",
            "Please enable location permission from settings.",
            [
              {
                text: "Cancel",
                style: "cancel",
              },
              {
                text: "Open Settings",
                onPress: () => Linking.openSettings(),
              },
            ],
          );
        } else {
          Alert.alert(
            "Location Required",
            "Location permission is required to receive delivery orders.",
          );
        }

        return;
      }

      const enabled = await ensureLocationEnabled();
      console.log("GPS ENABLED:", enabled);
      setLocationEnabled(enabled);

      if (!enabled) {
        Alert.alert("Turn On Location", "Please enable GPS services.");

        return;
      }
      const started = await setTrackingState(true);

      if (!started) {
        throw new Error("Unable to start location tracking");
      }
      await toggleOnlineStatus(true);
      setLocalOnline(true);
    } catch (e) {
      setLocalOnline(false);
      Alert.alert("Something went wrong", "Unable to go online.");
    } finally {
      setLoading(false);
      setPermissionChecked(true);
    }
  };
  useEffect(() => {
    if (!isOnline) return;

    if (!currentLocation) return;

    if (!activeOrders.length) return;

    const interval = setInterval(() => {
      activeOrders.forEach((order) => {
        if (order.status === "picked_up") {
          sendLocationUpdate(
            order.orderId,
            currentLocation.latitude,
            currentLocation.longitude,
          );
          // sendLocationUpdate(order.orderId, "19.185549", "72.978430");
        }
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [
    isOnline,
    currentLocation?.latitude,
    currentLocation?.longitude,
    activeOrders.length,
  ]);
  if (loading) {
    return <AppLoader label="Loading..." />;
  }

  if (isOnline === null) {
    return <AppLoader label="Preparing..." />;
  }
  if (!permissionChecked && isOnline) {
    return <AppLoader label="Checking Current Location..." />;
  }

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
            colors={isOnline ? ["#73d24a", "#4aa722"] : ["#9E9E9E", "#BDBDBD"]}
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
                    {orderHistory?.length || 0} Total Delivered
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
                  if (next === false && activeOrders?.length > 0) {
                    Toast.show({
                      type: "info",
                      text1: "Cannot go offline",
                      text2:
                        "You have active orders. Please complete them before going offline.",
                    });
                    return;
                  }
                  // ONLINE
                  if (next) {
                    setShowDisclosure(true);
                    return;
                  }
                  if (changingStatus) {
                    return;
                  }
                  setChangingStatus(true);
                  // OFFLINE
                  try {
                    try {
                      await toggleOnlineStatus(false);
                    } finally {
                      await setTrackingState(false);
                      setLocalOnline(false);
                    }
                  } catch (e) {
                    console.log("OFFLINE ERROR:", e);
                  } finally {
                    setChangingStatus(false);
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
                  <Text style={styles.cardLabelWhite}>Today Deliveries</Text>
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
            <View style={styles.ordersContainer}>
              {/* STATE HANDLING */}
              {!isOnline ? (
                // 🔴 OFFLINE STATE
                <View style={styles.illustrationBox}>
                  <Image
                    source={require("../../assets/png/offline.png")}
                    style={styles.illustration}
                  />

                  <Text style={styles.emptyTitle}>Waiting for Orders</Text>

                  <Text style={styles.emptySubtitle}>
                    Stay online. Nearby delivery requests will appear here
                    automatically.
                  </Text>
                </View>
              ) : hasActiveOrders ? (
                // 🟢 ACTIVE ORDERS
                <FlatList
                  style={{ flex: 1 }}
                  data={activeOrders}
                  keyExtractor={(item, index) => `${item.orderId}-${index}`}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 140,
                  }}
                  initialNumToRender={5}
                  maxToRenderPerBatch={5}
                  windowSize={5}
                  removeClippedSubviews
                  renderItem={({ item }) => <ActiveOrderCard order={item} />}
                  ListHeaderComponent={
                    <View style={styles.listHeader}>
                      <Text style={styles.activeTitle}>Active Orders</Text>
                    </View>
                  }
                />
              ) : (
                // 🟡 ONLINE BUT NO ORDERS
                <View style={styles.illustrationBox}>
                  {showBanner || !isInsuranceFilled ? (
                    <>
                      <Text style={styles.bottomText}>
                        No orders yet. Stay online, orders will appear here.
                      </Text>
                    </>
                  ) : (
                    <>
                      <LottieView
                        source={require("../../assets/lotti-files/online-boy.json")}
                        autoPlay
                        loop
                        style={styles.illustrationLotti}
                      />
                      <Text style={styles.bottomText}>
                        No orders yet. Stay online, orders will appear here.
                      </Text>
                    </>
                  )}
                </View>
              )}
            </View>
          </View>
        </View>
      </GradientScreen>
      <LocationDisclosureModal
        visible={showDisclosure}
        onContinue={continueLocationFlow}
        onClose={() => setShowDisclosure(false)}
      />
      <ConfirmModal
        visible={locationModal}
        title="Location Access Required"
        description={
          hasLocationAccess === false
            ? "Location permission was removed. Please enable it from settings to continue receiving delivery orders."
            : "Location services are turned off. Please enable GPS to continue deliveries."
        }
        image={require("../../assets/png/lost-location.png")}
        confirmText="Open Settings"
        cancelText="Stay Offline"
        confirmColor="#4CAF50"
        onConfirm={() => {
          setLocationModal(false);

          Linking.openSettings();
        }}
        onCancel={() => {
          setLocationModal(false);
        }}
      />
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
    fontSize: isTablet ? 20 : Typography.body,
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  sub: {
    fontSize: Typography.small,
    color: "#eee",
    fontFamily: fontStyle.regular,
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
    flex: 1,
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
  ordersContainer: {
    flex: 1,
    marginTop: 14,
  },
  illustrationBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 80,
  },

  emptyTitle: {
    marginTop: -10,
    fontSize: 22,
    color: Colors.textDark,
    fontFamily: fontStyle.bold,
    textAlign: "center",
  },

  emptySubtitle: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 24,
    color: Colors.gray600,
    textAlign: "center",
    paddingHorizontal: 20,
    fontFamily: fontStyle.medium,
  },
  illustration: {
    width: "60%",
    height: undefined,
    aspectRatio: 1,
    resizeMode: "contain",
  },
  illustrationLotti: {
    width: 300,
    resizeMode: "contain",
    aspectRatio: 1,
  },

  bottomText: {
    fontSize: Typography.body,
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    textAlign: "center",
  },
  listHeader: {},

  status: {
    color: "#2E7D32",
    fontWeight: "600",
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
  activeTitle: {
    fontSize: Typography.body,
    fontFamily: fontStyle.semiBold,
    marginBottom: 16,
    color: Colors.darkGreen,
  },
});
