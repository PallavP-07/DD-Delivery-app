import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  AppState,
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
  const [showBanner, setShowBanner] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sendingSOS, setSendingSOS] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [hasLocationAccess, setHasLocationAccess] = useState(true);
  const trackingStartedRef = useRef(false);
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

  const isInsuranceRequired =
    profile?.personal_info?.is_insurance_required === 1;
  const isInsuranceFilled = profile?.is_health_insurance_filled === 1;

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

      setLocationEnabled(enabled);

      if (!enabled) {
        Alert.alert("Turn On Location", "Please enable GPS services.");

        return;
      }

      // ONLINE
      setLocalOnline(true);

      trackingStartedRef.current = await setTrackingState(true);

      await toggleOnlineStatus(true);

      console.log("✅ Rider online");
    } catch (e) {
      console.log("ONLINE FLOW ERROR:", e);

      setLocalOnline(false);

      Alert.alert("Something went wrong", "Unable to go online.");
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

    const progress =
      item.totalDays > 0 ? item.completedDays / item.totalDays : 0;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          router.push({
            pathname: "/(orders)/tiffin-orders-details",
            params: {
              id: item.id,
              data: JSON.stringify(item.raw),
            },
          })
        }
        style={styles.card}
      >
        {/* TOP */}
        <View style={styles.topSection}>
          <View style={{ flex: 1 }}>
            <Text style={styles.customerName}>{item.customerName}</Text>

            <Text style={styles.vendorText}>{item.vendor}</Text>
          </View>

          <View style={styles.mealBadge}>
            <Text style={styles.mealText}>{item.meal}</Text>
          </View>
        </View>

        {/* TIME */}
        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={15} color={COLORS.gray} />

          <Text style={styles.timeText}>Deliver before {item.time}</Text>
        </View>

        {/* ADDRESS */}
        <View style={styles.addressRow}>
          <Ionicons name="location-outline" size={15} color={COLORS.gray} />

          <Text style={styles.address} numberOfLines={2}>
            {item.address || "Address unavailable"}
          </Text>
        </View>

        {/* PROGRESS */}
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Delivery Progress</Text>

            <Text style={styles.progressCount}>
              {item.completedDays}/{item.totalDays} Days
            </Text>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{item.completedDays}</Text>

            <Text style={styles.statLabel}>Delivered</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statValue}>{item.pendingCount}</Text>

            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statValue}>{item.pickedCount}</Text>

            <Text style={styles.statLabel}>Picked</Text>
          </View>
        </View>

        {/* BOTTOM */}
        <View style={styles.bottomRow}>
          {/* STATUS */}
          <View
            style={[
              styles.badge,
              {
                backgroundColor: status.bg,
              },
            ]}
          >
            <Text
              style={{
                color: status.color,
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {status.label}
            </Text>
          </View>

          {/* DETAILS */}
          <View style={styles.detailBtn}>
            <Text style={styles.detailText}>View Details</Text>

            <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <GradientScreen>
      <LinearGradient
        colors={isOnline ? ["#73d24a", "#3d9f13"] : ["#9E9E9E", "#BDBDBD"]}
        style={styles.header}
      >
        <View style={styles.userRow}>
          <View style={styles.userInfo}>
            <Image
              source={{ uri: "https://i.pravatar.cc/300/" }}
              style={styles.avatar}
            />
            <View>
              <Text style={styles.headerName}>
                {profile?.personal_info?.full_name || "User"}
              </Text>
              {/* <Text style={styles.sub}>
                    {orderHistory?.length || 0} Total Delivered
                  </Text> */}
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

              // ONLINE
              if (next) {
                setShowDisclosure(true);
                return;
              }

              // OFFLINE
              try {
                await setTrackingState(false);

                trackingStartedRef.current = false;

                setLocalOnline(false);

                await toggleOnlineStatus(false);
              } catch (e) {
                console.log("OFFLINE ERROR:", e);
              }
            }}
          />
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
                  source={require("../../assets/png/night-food.png")}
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
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },

  userRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  avatar: {
    width: isTablet ? 60 : 50,
    height: isTablet ? 60 : 50,
    borderRadius: 100,
  },

  headerName: {
    fontSize: isTablet ? 20 : 16,
    color: "#fff",
    fontFamily: fontStyle.semiBold,
  },

  headerSub: {
    fontSize: Typography.small,
    color: "#F3F4F6",
    fontFamily: fontStyle.regular,
    marginTop: 2,
  },

  sos: {
    backgroundColor: "#ff3b30",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },

  sosText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: fontStyle.semiBold,
  },

  switchWrapper: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 14,
  },

  /* ================= BODY ================= */

  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  heading: {
    fontSize: 24,
    color: Colors.darkGreen,
    fontFamily: fontStyle.bold,
  },

  subHeading: {
    fontSize: 13,
    color: Colors.gray700,
    marginBottom: 18,
    fontFamily: fontStyle.regular,
  },

  /* ================= CARD ================= */

  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  topSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  customerName: {
    fontSize: 16,
    color: COLORS.text,
    fontFamily: fontStyle.semiBold,
  },

  vendorText: {
    marginTop: 4,
    color: COLORS.gray,
    fontSize: 12,
    fontFamily: fontStyle.medium,
  },

  /* ================= BADGES ================= */

  mealBadge: {
    backgroundColor: COLORS.light,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 30,
  },

  mealText: {
    color: COLORS.primary,
    fontSize: 11,
    fontFamily: fontStyle.semiBold,
    textTransform: "capitalize",
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  /* ================= TIME ================= */

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },

  timeText: {
    marginLeft: 6,
    color: COLORS.text,
    fontSize: 13,
    fontFamily: fontStyle.medium,
  },

  /* ================= ADDRESS ================= */

  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 12,
    gap: 6,
  },

  address: {
    flex: 1,
    color: COLORS.gray,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: fontStyle.regular,
  },

  /* ================= PROGRESS ================= */

  progressContainer: {
    marginTop: 18,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  progressLabel: {
    color: COLORS.gray,
    fontSize: 12,
    fontFamily: fontStyle.medium,
  },

  progressCount: {
    color: COLORS.text,
    fontSize: 12,
    fontFamily: fontStyle.semiBold,
  },

  progressBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 20,
    overflow: "hidden",
  },

  progressFill: {
    height: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 20,
  },

  /* ================= STATS ================= */

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },

  statBox: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },

  statValue: {
    fontSize: 18,
    color: COLORS.text,
    fontFamily: fontStyle.bold,
  },

  statLabel: {
    marginTop: 2,
    fontSize: 11,
    color: COLORS.gray,
    fontFamily: fontStyle.medium,
  },

  /* ================= BOTTOM ================= */

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
  },

  detailBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,

    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  detailText: {
    color: COLORS.primary,
    fontSize: 13,
    fontFamily: fontStyle.semiBold,
  },

  /* ================= EMPTY ================= */

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 120,
    paddingHorizontal: 24,
  },

  emptyImage: {
    width: 230,
    height: 230,
    resizeMode: "contain",
  },

  emptyTitle: {
    marginTop: 12,
    fontSize: 20,
    color: COLORS.text,
    fontFamily: fontStyle.bold,
  },

  emptySub: {
    marginTop: 8,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 22,
    fontSize: 14,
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
