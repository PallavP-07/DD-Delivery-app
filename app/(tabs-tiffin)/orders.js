import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  AppState,
  Alert,
} from "react-native";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import GradientScreen from "../../src/components/layout/ScreenLayout";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Colors, fontStyle, Typography } from "../../src/theme";
import { useAgentStore } from "../../src/store/agentStore";
import OnlineToggle from "../../src/components/common/CustomOnlineOfflineButton";
import { agentApi } from "../../src/api/agentApi";
import LocationDisclosureModal from "../../src/components/location/LocationDisclosureModal";
import AppLoader from "../../src/components/common/AppLoader";
import * as Location from "expo-location";
import {
  setTrackingState,
  ensureLocationEnabled,
  checkAndRequestPermission,
} from "../../src/service/locationService";
import { useTiffinStore } from "../../src/store/tiffinStore";
import Toast from "react-native-toast-message";
import { fs } from "../../src/utils/scale";
const { width } = Dimensions.get("window");
let lastSOS = 0;
const isSmallDevice = width < 360;
const isTablet = width >= 768;
const COLORS = {
  primary: "#16A34A",
  light: "#DCFCE7",
  text: "#111827",
  gray: "#6B7280",
};

export default function Orders() {
  const router = useRouter();
  const { getProfile, profile, toggleOnlineStatus } = useAgentStore();

  const [localOnline, setLocalOnline] = useState(null);
  const [changingStatus, setChangingStatus] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendingSOS, setSendingSOS] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [hasLocationAccess, setHasLocationAccess] = useState(true);
  const trackingStartedRef = useRef(false);
  const { documents: { person_image: profileImage } = {} } = profile || {};
  const {
    orders,
    loading: orderLoading,
    fetchOrders,
    refreshOrders,
    refreshing,
  } = useTiffinStore();
  const lastCheckRef = useRef(0);
  const isOnline = localOnline;
  /* 🔥 remove delivered */

  /* 🔥 sort */

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (profile?.is_online !== undefined && localOnline === null) {
      setLocalOnline(profile.is_online === 1);
    }
  }, [profile]);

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
        const { status } = await Location.getForegroundPermissionsAsync();

        const granted = status === "granted";

        setLocationEnabled(enabled);
        setHasLocationAccess(granted);
        setPermissionChecked(true);

        // restart tracking if online
        if (isOnline && granted && enabled && !trackingStartedRef.current) {
          const ok = await setTrackingState(true);

          trackingStartedRef.current = ok === true;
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
    // wait until checks completed
    if (!permissionChecked) return;

    // only auto offline AFTER fully online
    if (
      isOnline === true &&
      (hasLocationAccess === false || locationEnabled === false)
    ) {
      console.log("⚠️ Auto offline due to location issue");

      trackingStartedRef.current = false;

      setLocalOnline(false);

      toggleOnlineStatus(false);
    }
  }, [permissionChecked, isOnline, hasLocationAccess, locationEnabled]);

  const continueLocationFlow = async () => {
    try {
      setShowDisclosure(false);
      setLoading(true);

      const permission = await checkAndRequestPermission();

      console.log("📍 PERMISSION RESULT:", JSON.stringify(permission, null, 2));

      if (!permission.foreground) {
        setHasLocationAccess(false);

        Alert.alert(
          "Location Required",
          "Please allow location access to receive delivery orders.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            ...(permission?.foregroundPermission?.canAskAgain === false
              ? [
                  {
                    text: "Open Settings",
                    onPress: () => Linking.openSettings(),
                  },
                ]
              : []),
          ],
        );

        return;
      }

      setHasLocationAccess(true);

      /* =========================================
       GPS SERVICES
    ========================================= */

      const enabled = await ensureLocationEnabled();

      console.log("📍 GPS ENABLED:", enabled);

      setLocationEnabled(enabled);

      if (!enabled) {
        Alert.alert(
          "Turn On Location",
          "Please turn on Location Services to receive delivery orders.",
        );

        return;
      }

      /* =========================================
       START TRACKING
       
       IMPORTANT:
       Background permission is NOT required.
    ========================================= */

      const tracking = await setTrackingState(true);

      console.log("📍 TRACKING RESULT:", tracking);

      if (!tracking?.success) {
        throw new Error("Unable to start location tracking");
      }

      /* =========================================
       GO ONLINE
    ========================================= */

      await toggleOnlineStatus(true);

      setLocalOnline(true);

      setPermissionChecked(true);

      /* =========================================
       BACKGROUND PERMISSION MISSING
       
       Don't block Online.
    ========================================= */

      if (tracking.backgroundMissing) {
        setTimeout(async () => {
          try {
            const bg = await Location.getBackgroundPermissionsAsync();

            if (!bg.granted) {
              setLocationModal(true);
            }
          } catch (error) {
            console.log("Background permission check error:", error);
          }
        }, 4000);
      }
    } catch (error) {
      console.log("❌ GO ONLINE ERROR:", error);

      setLocalOnline(false);

      Alert.alert("Something went wrong", "Unable to start location tracking.");
    } finally {
      setLoading(false);
      setPermissionChecked(true);
    }
  };

  const formattedOrders = useMemo(() => {
    return orders.map((item) => {
      const deliveries = item.deliveries || [];

      const deliveredCount = deliveries.filter(
        (d) => d.status === "delivered",
      ).length;

      const pickedCount = deliveries.filter(
        (d) => d.status === "picked_up",
      ).length;

      const pendingCount = deliveries.filter(
        (d) => d.status === "pending",
      ).length;

      // today's delivery
      const todayDelivery = deliveries.find(
        (d) => d.delivery_date === new Date().toISOString().split("T")[0],
      );

      return {
        id: item.order_id,

        customerName: item.user?.name || "Customer",

        time: item.tiffin?.time_slot_start || "--",

        meal: item.tiffin?.selected_food || "Meal",

        totalDays: deliveries.length,

        completedDays: deliveredCount,

        status: todayDelivery?.status || "pending",

        address: item.user?.address?.formatted_address,

        vendor: item.vendor_name,

        branch: item.branch_name,

        raw: item,

        pendingCount,
        pickedCount,
      };
    });
  }, [orders]);
  const activeOrders = useMemo(() => {
    return formattedOrders.filter((o) => o.status !== "delivered");
  }, [formattedOrders]);
  const sortedOrders = useMemo(() => {
    const priority = {
      pending: 0,
      picked: 1,
      picked_up: 1,
    };

    return [...(activeOrders || [])].sort(
      (a, b) => (priority[a.status] ?? 99) - (priority[b.status] ?? 99),
    );
  }, [activeOrders]);

  if (loading) {
    return <AppLoader label="Loading..." />;
  }

  if (isOnline === null) {
    return <AppLoader label="Preparing..." />;
  }
  if (!permissionChecked && isOnline) {
    return <AppLoader label="Checking Current Location..." />;
  }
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

  const getStatusUI = (status) => {
    switch (status) {
      case "picked":
      case "picked_up":
        return {
          label: "Picked Up",
          bg: "#FEF3C7",
          color: "#F59E0B",
        };

      case "delivered":
        return {
          label: "Delivered",
          bg: "#DCFCE7",
          color: "#16A34A",
        };

      default:
        return {
          label: "Pending",
          bg: "#FEE2E2",
          color: "#EF4444",
        };
    }
  };
  const renderItem = ({ item }) => {
    const status = getStatusUI(item.status);

    const totalDays = Math.max(Number(item.totalDays) || 0, 0);
    const completedDays = Math.max(Number(item.completedDays) || 0, 0);
    const pendingCount = Math.max(Number(item.pendingCount) || 0, 0);
    const pickedCount = Math.max(Number(item.pickedCount) || 0, 0);

    const progress = totalDays > 0 ? Math.min(completedDays / totalDays, 1) : 0;

    const customerName = item.customerName?.trim() || "Customer";
    const vendorName = item.vendor?.trim() || "Tiffin service";
    const meal = item.meal?.trim() || "Meal not specified";
    const deliveryTime = item.time?.trim() || "Time not set";
    const address = item.address?.trim() || "Delivery address unavailable";

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          router.push({
            pathname: "/(orders)/tiffin-orders-details",
            params: {
              id: String(item.id ?? ""),
              data: JSON.stringify(item.raw ?? {}),
            },
          })
        }
        style={styles.card}
      >
        {/* Customer + meal */}
        <View style={styles.topSection}>
          <View style={styles.customerInfo}>
            <View style={styles.customerTextContainer}>
              <Text style={styles.customerName} numberOfLines={1}>
                {customerName}
              </Text>

              <Text style={styles.vendorText} numberOfLines={1}>
                {vendorName}
              </Text>
            </View>
          </View>

          <View style={styles.mealBadge}>
            <Text style={styles.mealText} numberOfLines={1}>
              {meal}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
        {/* Delivery details */}
        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color={COLORS.gray} />
            <Text style={styles.detailValue} numberOfLines={1}>
              {item.time ? `Deliver before ${deliveryTime}` : deliveryTime}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color={COLORS.gray} />
            <Text style={styles.address} numberOfLines={2}>
              {address}
            </Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Delivery progress</Text>

            <Text style={styles.progressCount}>
              {completedDays}/{totalDays} days
            </Text>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progress * 100}%` }]}
            />
          </View>
        </View>

        {/* Compact stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: "#16A34A" }]} />
            <Text style={styles.statLabel}>Delivered</Text>
            <Text style={styles.statValue}>{completedDays}</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: "#F59E0B" }]} />
            <Text style={styles.statLabel}>Pending</Text>
            <Text style={styles.statValue}>{pendingCount}</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={[styles.statDot, { backgroundColor: "#3B82F6" }]} />
            <Text style={styles.statLabel}>Picked</Text>
            <Text style={styles.statValue}>{pickedCount}</Text>
          </View>
        </View>

        {/* Status + action */}
        <View style={styles.bottomRow}>
          <View style={styles.detailBtn}>
            <Text style={styles.detailText}>View details</Text>
            <Ionicons name="chevron-forward" size={15} color={COLORS.primary} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <GradientScreen>
      <LinearGradient
        colors={isOnline ? ["#7ad951", "#43a519"] : ["#9E9E9E", "#BDBDBD"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.header}
      >
        <View style={styles.userRow}>
          <View style={styles.userInfo}>
            {profileImage ? (
              <Image
                source={{
                  uri: `${process.env.EXPO_PUBLIC_API_URL}/${profileImage.replace(/\\/g, "/")}`,
                }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Ionicons name="person" size={26} color="#FFFFFF" />
              </View>
            )}
            <View>
              <Text style={styles.name}>
                {profile?.personal_info?.full_name || "User"}
              </Text>
              <Text
                style={{
                  fontSize: fs(12),
                  color: "#eee",
                  fontFamily: fontStyle.regular,
                }}
              >
                Partner ID: {profile?.id || "0000"}
              </Text>
            </View>
          </View>
          <View
            style={{
              alignItems: "flex-end",
              gap: 12,
            }}
          >
            <TouchableOpacity style={styles.sos} onPress={handleSOS}>
              <Text style={styles.sosText}>SOS</Text>
            </TouchableOpacity>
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
                    await toggleOnlineStatus(false);

                    await setTrackingState(false);

                    resetLocationSync();

                    setLocalOnline(false);
                  } catch (e) {
                    console.log("OFFLINE ERROR:", e);
                  } finally {
                    setChangingStatus(false);
                  }
                }}
              />
            </View>
          </View>
        </View>
      </LinearGradient>
      <View style={{ padding: 16 }}>
        <Text style={styles.heading}>Today’s Tasks</Text>
        <Text style={styles.subHeading}>
          {activeOrders.length} Active Deliveries
        </Text>

        <FlatList
          data={sortedOrders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingBottom: 160,
            flexGrow: 1,
          }}
          refreshing={refreshing}
          onRefresh={refreshOrders}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !orderLoading && (
              <View style={styles.emptyContainer}>
                <Image
                  source={require("../../assets/png/no-active-order.png")}
                  style={styles.emptyImage}
                />

                <Text style={styles.emptyTitle}>No Active Deliveries</Text>

                <Text style={styles.emptySub}>
                  Assigned tiffin deliveries will appear here.
                </Text>
              </View>
            )
          }
        />
      </View>
      <LocationDisclosureModal
        visible={showDisclosure}
        onContinue={continueLocationFlow}
        onClose={() => setShowDisclosure(false)}
      />
    </GradientScreen>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  /* ================= HEADER ================= */

  header: {
    paddingTop: 16,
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
    alignItems: "flex-start",
    gap: 10,
  },

  avatar: {
    width: isTablet ? 60 : 48,
    height: isTablet ? 60 : 48,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#438d2c",
  },
  avatarFallback: {
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },

  name: {
    fontSize: isTablet ? fs(20) : Typography.body,
    color: "#fff",
    fontFamily: fontStyle.semiBold,
    includeFontPadding: false,
  },

  sub: {
    fontSize: Typography.small,
    color: "#eee",
    fontFamily: fontStyle.regular,
    includeFontPadding: false,
  },

  sos: {
    backgroundColor: "#ff3b30",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    width: 60,
    alignItems: "center",
  },
  lottie: {
    width: 220,
    height: 220,
    alignSelf: "center",
    zIndex: 20,
  },
  sosText: {
    color: "#fff",
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
    includeFontPadding: false,
  },

  switchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    justifyContent: "flex-end",
  },

  /* ================= BODY ================= */

  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  heading: {
    fontSize: fs(24),
    color: Colors.darkGreen,
    fontFamily: fontStyle.bold,
  },

  subHeading: {
    fontSize: fs(13),
    color: Colors.gray700,
    marginBottom: 18,
    fontFamily: fontStyle.regular,
  },

  /* ================= CARD ================= */
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EAEFEA",
    shadowColor: "#000",
    shadowOpacity: 0.035,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },

  topSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  customerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },

  customerTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  customerName: {
    fontSize: fs(14),
    color: Colors.textDark,
    fontFamily: fontStyle.semiBold,
    includeFontPadding: false,
  },

  vendorText: {
    marginTop: 4,
    color: Colors.gray600,
    fontSize: fs(12),
    fontFamily: fontStyle.regular,
  },

  mealBadge: {
    maxWidth: "44%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: "#F0FDF4",
  },

  mealText: {
    flexShrink: 1,
    color: "#15803D",
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
    textTransform: "capitalize",
  },
  divider: {
    height: 1,
    marginVertical: 4,
    borderWidth: 0.8,
    borderColor: Colors.gray200,
    borderStyle: "dashed",
  },

  detailsSection: {
    gap: 9,
    marginTop: 4,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },

  detailValue: {
    flex: 1,
    color: "#374151",
    fontSize: fs(12),
    fontFamily: fontStyle.medium,
    lineHeight: 18,
  },

  address: {
    flex: 1,
    color: "#6B7280",
    fontSize: fs(12),
    lineHeight: 18,
    fontFamily: fontStyle.regular,
  },

  progressContainer: {
    marginTop: 16,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  progressLabel: {
    color: "#6B7280",
    fontSize: fs(11),
    fontFamily: fontStyle.medium,
  },

  progressCount: {
    color: "#374151",
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  progressBar: {
    height: 5,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#16A34A",
    borderRadius: 10,
  },

  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    paddingVertical: 11,
    paddingHorizontal: 8,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
  },

  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    columnGap: 5,
    rowGap: 3,
  },

  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statLabel: {
    color: "#6B7280",
    fontSize: fs(10),
    fontFamily: fontStyle.medium,
  },

  statValue: {
    color: "#111827",
    fontSize: fs(12),
    fontFamily: fontStyle.bold,
  },

  statDivider: {
    width: 1,
    height: 22,
    backgroundColor: "#E5E7EB",
    marginHorizontal: 4,
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 13,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusText: {
    fontSize: fs(11),
    fontFamily: fontStyle.semiBold,
  },

  detailBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingVertical: 5,
    paddingLeft: 8,
  },

  detailText: {
    color: "#15803D",
    fontSize: fs(12),
    fontFamily: fontStyle.semiBold,
  },
  /* ================= EMPTY ================= */

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 80,
    paddingHorizontal: 24,
  },

  emptyImage: {
    width: 240,
    height: 240,
    resizeMode: "contain",
  },

  emptyTitle: {
    marginTop: 12,
    fontSize: fs(20),
    color: COLORS.text,
    fontFamily: fontStyle.bold,
  },

  emptySub: {
    marginTop: 8,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 22,
    fontSize: fs(14),
    fontFamily: fontStyle.regular,
  },

  /* ================= LOADER ================= */

  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },

  loaderBox: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },

  /* ================= UTIL ================= */

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
