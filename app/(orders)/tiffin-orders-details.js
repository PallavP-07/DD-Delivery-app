import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import GradientScreen from "../../src/components/layout/ScreenLayout";
import CommonHeader from "../../src/components/common/stackHeader";

import { useTiffinStore } from "../../src/store/tiffinStore";

const COLORS = {
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceSoft: "#F9FAFB",
  surfaceTint: "#F0FDF4",
  border: "#E5E7EB",
  borderSoft: "#EEF2F7",
  text: "#0F172A",
  subText: "#64748B",
  muted: "#94A3B8",
  primary: "#22C55E",
  primaryDark: "#16A34A",
  primarySoft: "#DCFCE7",
  accent: "#14B8A6",
  info: "#3B82F6",
  warning: "#F59E0B",
  danger: "#EF4444",
  shadow: "#0F172A",
};

const STATUS = {
  pending: {
    label: "Pending",
    color: COLORS.danger,
    bg: "#FEF2F2",
  },

  picked_up: {
    label: "Picked Up",
    color: COLORS.warning,
    bg: "#FFFBEB",
  },

  delivered: {
    label: "Delivered",
    color: COLORS.primaryDark,
    bg: "#F0FDF4",
  },
};

function StatChip({ icon, label }) {
  return (
    <View style={styles.statChip}>
      <View style={styles.statIconWrap}>
        <Ionicons name={icon} size={15} color={COLORS.primaryDark} />
      </View>

      <Text style={styles.statText}>{label}</Text>
    </View>
  );
}

function ActionButton({ icon, label, color, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        {
          borderColor: `${color}22`,
          backgroundColor: `${color}10`,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.actionBadge,
          {
            backgroundColor: color,
          },
        ]}
      >
        <Ionicons name={icon} size={16} color="#fff" />
      </View>

      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function Stepper({ status }) {
  const steps = ["Pending", "Picked", "Delivered"];

  const current = status === "pending" ? 0 : status === "picked_up" ? 1 : 2;

  return (
    <View style={styles.stepperRow}>
      {steps.map((step, index) => {
        const done = index <= current;

        const last = index === steps.length - 1;

        return (
          <View key={step} style={styles.stepBlock}>
            <View
              style={[
                styles.stepCircle,
                done ? styles.stepCircleDone : styles.stepCircleIdle,
              ]}
            >
              {done && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>

            <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>
              {step}
            </Text>

            {!last && (
              <View
                style={[
                  styles.stepLine,
                  {
                    backgroundColor:
                      index < current ? COLORS.primary : COLORS.border,
                  },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function TiffinOrderScreen() {
  const { id, data } = useLocalSearchParams();

  const insets = useSafeAreaInsets();

  const { pickupOrder, deliverOrder } = useTiffinStore();

  const order = useMemo(() => {
    try {
      return JSON.parse(data);
    } catch (e) {
      return null;
    }
  }, [data]);

  const deliveries = order?.deliveries || [];

  const todayDate = new Date().toISOString().split("T")[0];

  const today =
    deliveries.find((d) => d.delivery_date === todayDate) || deliveries[0];

  const currentStatus = STATUS[today?.status] || STATUS.pending;

  const historyData = deliveries.map((item, index) => ({
    day: index + 1,
    date: item.delivery_date,
    status: item.status,
  }));

  if (!order) {
    return null;
  }

  const customerName = order?.user?.name || "Customer";

  const customerPhone = order?.user?.phone || "";

  const vendorPhone = order?.vendor_phone || "";

  const customerAddress =
    order?.user?.address?.formatted_address || "Address unavailable";

  const vendorAddress =
    order?.branch_address ||
    order?.vendor_address ||
    "Vendor address unavailable";

  const deliveryTime = order?.tiffin?.time_slot_start || "--";

  const meal = order?.tiffin?.selected_food || "Meal";

  const deliveredCount = deliveries.filter(
    (d) => d.status === "delivered",
  ).length;

  const progress =
    deliveries.length > 0 ? deliveredCount / deliveries.length : 0;

  const call = async (phone) => {
    if (!phone) {
      Alert.alert("Phone unavailable");

      return;
    }

    const url = `tel:${phone}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      Linking.openURL(url);
    }
  };

  const openMap = async () => {
    const destination = encodeURIComponent(customerAddress);

    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      Linking.openURL(url);
    }
  };

  const handleMainAction = async () => {
    try {
      if (today?.status === "pending") {
        await pickupOrder(order.order_id);
      } else if (today?.status === "picked_up") {
        await deliverOrder(order.order_id);
      }
    } catch (e) {
      console.log("ACTION ERROR:", e);
    }
  };

  return (
    <GradientScreen>
      <CommonHeader title="Order Details" />

      <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
        <View style={styles.container}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: insets.bottom + 120,
            }}
          >
            {/* HERO CARD */}

            <View style={styles.heroCard}>
              <LinearGradient
                colors={["#FFFFFF", "#F8FAFC"]}
                style={styles.heroGradient}
              >
                {/* TOP */}

                <View style={styles.topRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerName}>{customerName}</Text>

                    <Text style={styles.orderId}>Order #{id}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: currentStatus.bg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: currentStatus.color,
                        },
                      ]}
                    >
                      {currentStatus.label}
                    </Text>
                  </View>
                </View>

                {/* MEAL */}

                <View style={styles.mealBadge}>
                  <Ionicons
                    name="restaurant-outline"
                    size={16}
                    color={COLORS.primaryDark}
                  />

                  <Text style={styles.mealText}>{meal}</Text>
                </View>

                {/* TIME */}

                <View style={styles.heroPill}>
                  <Ionicons
                    name="alarm-outline"
                    size={17}
                    color={COLORS.primaryDark}
                  />

                  <Text style={styles.heroPillText}>
                    Deliver before {deliveryTime}
                  </Text>
                </View>

                {/* STATS */}

                <View style={styles.metricsRow}>
                  <StatChip
                    icon="calendar-outline"
                    label={`${deliveries.length} Days`}
                  />

                  <StatChip
                    icon="checkmark-circle-outline"
                    label={`${deliveredCount} Delivered`}
                  />

                  <StatChip icon="navigate-outline" label="Live Tracking" />
                </View>

                {/* PROGRESS */}

                <View style={styles.progressWrap}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Delivery Progress</Text>

                    <Text style={styles.progressCount}>
                      {deliveredCount}/{deliveries.length}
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

                {/* ADDRESSES */}

                <View style={styles.addressCard}>
                  <View style={styles.addressRow}>
                    <View
                      style={[
                        styles.addressDot,
                        {
                          backgroundColor: COLORS.primary,
                        },
                      ]}
                    />

                    <View
                      style={{
                        flex: 1,
                      }}
                    >
                      <Text style={styles.addressLabel}>Pickup</Text>

                      <Text style={styles.addressText}>{vendorAddress}</Text>
                    </View>
                  </View>

                  <View style={styles.addressDivider} />

                  <View style={styles.addressRow}>
                    <View
                      style={[
                        styles.addressDot,
                        {
                          backgroundColor: COLORS.info,
                        },
                      ]}
                    />

                    <View
                      style={{
                        flex: 1,
                      }}
                    >
                      <Text style={styles.addressLabel}>Drop</Text>

                      <Text style={styles.addressText}>{customerAddress}</Text>
                    </View>
                  </View>
                </View>

                {/* STEPPER */}

                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Delivery Flow</Text>

                    <Text style={styles.sectionSub}>
                      {today?.status === "pending"
                        ? "Waiting for pickup"
                        : today?.status === "picked_up"
                          ? "Heading to customer"
                          : "Completed"}
                    </Text>
                  </View>

                  <Stepper status={today?.status} />
                </View>

                {/* ACTION */}

                {today?.status !== "delivered" && (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={styles.primaryButton}
                    onPress={handleMainAction}
                  >
                    <Ionicons
                      name={
                        today?.status === "pending"
                          ? "bag-check-outline"
                          : "checkmark-circle-outline"
                      }
                      size={18}
                      color="#fff"
                    />

                    <Text style={styles.primaryButtonText}>
                      {today?.status === "pending"
                        ? "Start Pickup"
                        : "Mark Delivered"}
                    </Text>
                  </TouchableOpacity>
                )}

                {/* QUICK ACTIONS */}

                <View style={styles.actionsRow}>
                  <ActionButton
                    icon="call-outline"
                    label="Customer"
                    color={COLORS.info}
                    onPress={() => call(customerPhone)}
                  />

                  <ActionButton
                    icon="restaurant-outline"
                    label="Vendor"
                    color={COLORS.primaryDark}
                    onPress={() => call(vendorPhone)}
                  />

                  <ActionButton
                    icon="navigate-outline"
                    label="Map"
                    color={COLORS.accent}
                    onPress={openMap}
                  />
                </View>
              </LinearGradient>
            </View>

            {/* HISTORY */}

            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Delivery History</Text>

              <Text style={styles.historySub}>Previous delivery days</Text>
            </View>

            <FlatList
              scrollEnabled={false}
              data={historyData}
              keyExtractor={(item, index) => `${item.day}-${index}`}
              ItemSeparatorComponent={() => (
                <View
                  style={{
                    height: 10,
                  }}
                />
              )}
              renderItem={({ item }) => {
                const s = STATUS[item.status] || STATUS.pending;

                return (
                  <View style={styles.historyCard}>
                    <View
                      style={{
                        flex: 1,
                      }}
                    >
                      <View
                        style={[
                          styles.historyBadge,
                          {
                            backgroundColor: s.bg,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.historyBadgeText,
                            {
                              color: s.color,
                            },
                          ]}
                        >
                          {s.label}
                        </Text>
                      </View>

                      <Text style={styles.historyDay}>Day {item.day}</Text>

                      <Text style={styles.historyDate}>{item.date}</Text>
                    </View>

                    <View
                      style={[
                        styles.historyIconWrap,
                        {
                          backgroundColor: `${s.color}15`,
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          item.status === "delivered"
                            ? "checkmark-circle"
                            : item.status === "picked_up"
                              ? "bicycle"
                              : "time"
                        }
                        size={18}
                        color={s.color}
                      />
                    </View>
                  </View>
                );
              }}
            />
          </ScrollView>
        </View>
      </SafeAreaView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },

  heroCard: {
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: "#fff",

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 5,
    },

    elevation: 4,
  },

  heroGradient: {
    padding: 18,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  customerName: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },

  orderId: {
    marginTop: 4,
    color: COLORS.subText,
    fontSize: 13,
  },

  statusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
  },

  statusText: {
    fontWeight: "700",
    fontSize: 12,
  },

  mealBadge: {
    marginTop: 14,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
  },

  mealText: {
    color: COLORS.primaryDark,
    fontWeight: "700",
    textTransform: "capitalize",
  },

  heroPill: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surfaceTint,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
  },

  heroPillText: {
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  metricsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },

  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },

  statIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primarySoft,
  },

  statText: {
    fontWeight: "700",
    color: COLORS.text,
    fontSize: 12,
  },

  progressWrap: {
    marginTop: 18,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  progressLabel: {
    color: COLORS.subText,
    fontWeight: "600",
  },

  progressCount: {
    fontWeight: "700",
    color: COLORS.text,
  },

  progressBar: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 100,
    overflow: "hidden",
  },

  progressFill: {
    height: 8,
    backgroundColor: COLORS.primaryDark,
  },

  addressCard: {
    marginTop: 18,
    backgroundColor: "#FCFCFD",
    borderRadius: 20,
    padding: 16,
  },

  addressRow: {
    flexDirection: "row",
    gap: 10,
  },

  addressDot: {
    width: 10,
    height: 10,
    borderRadius: 100,
    marginTop: 5,
  },

  addressLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.subText,
    marginBottom: 4,
  },

  addressText: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.text,
    fontWeight: "600",
  },

  addressDivider: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
    marginVertical: 14,
  },

  sectionBlock: {
    marginTop: 20,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  sectionSub: {
    color: COLORS.subText,
    fontWeight: "600",
    fontSize: 12,
  },

  stepperRow: {
    flexDirection: "row",
  },

  stepBlock: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },

  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },

  stepCircleDone: {
    backgroundColor: COLORS.primaryDark,
  },

  stepCircleIdle: {
    backgroundColor: "#E2E8F0",
  },

  stepLine: {
    position: "absolute",
    top: 14,
    left: "50%",
    right: "-50%",
    height: 2,
  },

  stepLabel: {
    marginTop: 8,
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: "600",
  },

  stepLabelDone: {
    color: COLORS.primaryDark,
    fontWeight: "700",
  },

  primaryButton: {
    marginTop: 22,
    backgroundColor: COLORS.primaryDark,
    borderRadius: 18,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },

  primaryButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },

  actionButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },

  actionBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },

  historyHeader: {
    marginTop: 22,
    marginBottom: 12,
  },

  historyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  historySub: {
    marginTop: 3,
    color: COLORS.subText,
    fontSize: 12,
  },

  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 2,
  },

  historyBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    marginBottom: 8,
  },

  historyBadgeText: {
    fontWeight: "700",
    fontSize: 11,
  },

  historyDay: {
    fontWeight: "800",
    fontSize: 14,
    color: COLORS.text,
  },

  historyDate: {
    marginTop: 3,
    color: COLORS.subText,
    fontSize: 12,
  },

  historyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
});
