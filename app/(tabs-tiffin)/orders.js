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
import { fontStyle, Typography } from "../../src/theme";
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
const { width } = Dimensions.get("window");

const isSmallDevice = width < 360;
const isTablet = width >= 768;
const COLORS = {
  primary: "#16A34A",
  light: "#DCFCE7",
  text: "#111827",
  gray: "#6B7280",
};

const INITIAL_ORDERS = [
  {
    id: "ORD1234",
    customerName: "Rahul Sharma",
    time: "12:30 PM",
    meal: "Lunch",
    totalDays: 30,
    completedDays: 12,
    status: "pending",
  },
  {
    id: "ORD5678",
    customerName: "Anjali Verma",
    time: "1:00 PM",
    meal: "Lunch",
    totalDays: 30,
    completedDays: 18,
    status: "picked",
  },
  {
    id: "ORD9999",
    customerName: "Vikas Singh",
    time: "12:45 PM",
    meal: "Dinner",
    totalDays: 7,
    completedDays: 7,
    status: "delivered",
  },
];

export default function Orders() {
  const router = useRouter();
    const { getProfile, profile, toggleOnlineStatus } = useAgentStore();
  const [orders] = useState(INITIAL_ORDERS);
    const [localOnline, setLocalOnline] = useState(null);
      const [showBanner, setShowBanner] = useState(true);
      const [loading, setLoading] = useState(false);
      const [sendingSOS, setSendingSOS] = useState(false);
      const [permissionChecked, setPermissionChecked] = useState(false);
      const [showDisclosure, setShowDisclosure] = useState(false);
        const [locationEnabled, setLocationEnabled] = useState(true);
        const [hasLocationAccess, setHasLocationAccess] = useState(true);
      const trackingStartedRef = useRef(false);
      const lastCheckRef = useRef(0);
const isOnline = localOnline;
  /* 🔥 remove delivered */
  const activeOrders = useMemo(() => {
    return orders.filter((o) => o.status !== "delivered");
  }, [orders]);
 const isInsuranceRequired =
    profile?.personal_info?.is_insurance_required === 1;
  const isInsuranceFilled = profile?.is_health_insurance_filled === 1;

 
  /* 🔥 sort */
  const sortedOrders = useMemo(() => {
    const priority = { pending: 0, picked: 1 };
    return [...activeOrders].sort(
      (a, b) => priority[a.status] - priority[b.status],
    );
  }, [activeOrders]);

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
        return { label: "Picked", bg: "#FEF3C7", color: "#F59E0B" };
      default:
        return { label: "Pending", bg: "#FEE2E2", color: "#EF4444" };
    }
  };

  const renderItem = ({ item }) => {
    const status = getStatusUI(item.status);
    const progress = item.completedDays / item.totalDays;

    return (
      <View style={styles.card}>
        {/* TOP */}
        <View style={styles.rowBetween}>
          <Text style={styles.name}>{item.customerName}</Text>
          <Text style={styles.orderId}>#{item.id}</Text>
        </View>

        {/* DELIVERY TIME */}
        <View style={styles.row}>
          <Ionicons name="time-outline" size={16} color={COLORS.gray} />
          <Text style={styles.timeText}>Deliver before {item.time}</Text>

          <View style={styles.mealBadge}>
            <Text style={styles.mealText}>{item.meal}</Text>
          </View>
        </View>

        {/* PROGRESS */}
        <View style={{ marginTop: 10 }}>
          <Text style={styles.progressText}>
            {item.completedDays}/{item.totalDays} days completed
          </Text>

          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progress * 100}%` }]}
            />
          </View>
        </View>

        {/* BOTTOM */}
        <View style={styles.rowBetween}>
          {/* STATUS */}
          <View style={[styles.badge, { backgroundColor: status.bg }]}>
            <Text style={{ color: status.color, fontSize: 12 }}>
              {status.label}
            </Text>
          </View>

          {/* VIEW DETAILS BUTTON */}
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(orders)/tiffin-orders-details",
                params: { id: item.id },
              })
            }
            style={styles.detailBtn}
          >
            <Text style={styles.detailText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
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
                  <Text style={styles.name}>
                    {profile?.personal_info?.full_name || "User"}
                  </Text>
                  {/* <Text style={styles.sub}>
                    {orderHistory?.length || 0} Total Delivered
                  </Text> */}
                </View>
              </View>

              <TouchableOpacity style={styles.sos} onPress={handleSOS} >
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
          showsVerticalScrollIndicator={false}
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
      fontSize:Typography.small,
      color: "#eee",
      fontFamily:fontStyle.regular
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
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },

  subHeading: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 12,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    elevation: 4,
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  orderId: {
    fontSize: 12,
    color: COLORS.gray,
  },

  timeText: {
    marginLeft: 6,
    color: COLORS.text,
    fontSize: 13,
    flex: 1,
  },

  mealBadge: {
    backgroundColor: COLORS.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  mealText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "600",
  },

  progressText: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },

  progressBar: {
    height: 6,
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
  },

  progressFill: {
    height: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  detailBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  detailText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
});
